import http from "node:http";
import type { AddressInfo } from "node:net";
import { createClient } from "../src/index.js";
import type { ClientOptions } from "../src/index.js";

export interface Recorded {
	method: string;
	path: string;
	query: URLSearchParams;
	headers: http.IncomingHttpHeaders;
	rawBody: string;
	json: unknown;
}

export interface Reply {
	status?: number;
	body?: unknown;
	headers?: Record<string, string>;
	raw?: string | Uint8Array;
}

export type Handler = (request: Recorded) => Reply | Promise<Reply>;

export interface TestServer {
	url: string;
	requests: Recorded[];
	last: Recorded;
	close(): Promise<void>;
}

/** Gerçek bir `node:http` sunucusu; her isteği kaydeder ve `handler`'ın yanıtını döner. */
export async function startServer(handler: Handler = () => ({ body: { success: true } })): Promise<TestServer> {
	const requests: Recorded[] = [];
	const server = http.createServer((req, res) => {
		const chunks: Buffer[] = [];
		req.on("data", (chunk: Buffer) => chunks.push(chunk));
		req.on("end", async () => {
			const rawBody = Buffer.concat(chunks).toString("utf8");
			const url = new URL(req.url ?? "/", "http://localhost");
			let json: unknown;
			try {
				json = rawBody ? JSON.parse(rawBody) : undefined;
			} catch {
				json = undefined;
			}
			const recorded: Recorded = { method: req.method ?? "GET", path: url.pathname, query: url.searchParams, headers: req.headers, rawBody, json };
			requests.push(recorded);
			const reply = await handler(recorded);
			if (reply.raw !== undefined) {
				res.writeHead(reply.status ?? 200, reply.headers ?? {});
				res.end(reply.raw);
				return;
			}
			res.writeHead(reply.status ?? 200, { "content-type": "application/json", ...reply.headers });
			res.end(JSON.stringify(reply.body ?? { success: true }));
		});
	});
	await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
	const { port } = server.address() as AddressInfo;
	return {
		url: `http://127.0.0.1:${port}`,
		requests,
		get last() {
			const last = requests[requests.length - 1];
			if (!last) throw new Error("no request recorded");
			return last;
		},
		close: () =>
			new Promise<void>((resolve) => {
				server.closeAllConnections?.();
				server.close(() => resolve());
			}),
	};
}

export const errorBody = (code: string, message = code, details?: Record<string, unknown>) => ({
	success: false,
	error: { code, message, ...(details ? { details } : {}) },
});

/** Sunucuya bağlı bir istemci kurar. */
export function clientFor(server: TestServer, options: ClientOptions = {}) {
	return createClient({ apiKey: "cr_live_test", baseUrl: server.url, ...options });
}
