import { afterEach, describe, expect, it } from "vitest";
import { createClient } from "../src/index.js";
import type { Inspector } from "../src/index.js";
import { clientFor, errorBody, startServer } from "./helpers.js";
import type { TestServer } from "./helpers.js";

let server: TestServer;
afterEach(() => server.close());

type Recorded = [string, Record<string, unknown>];
function recorder(): { inspector: Inspector; events: Recorded[] } {
	const events: Recorded[] = [];
	const inspector: Inspector = {
		on_request: (e) => events.push(["request", e as never]),
		on_response: (e) => events.push(["response", e as never]),
		on_body: (e) => events.push(["body", e as never]),
		on_error: (e) => events.push(["error", e as never]),
		on_settled: (e) => events.push(["settled", e as never]),
	};
	return { inspector, events };
}

describe("inspector", () => {
	it("başarılı istek: request → response → body → settled(ok); op ve service label'ları", async () => {
		server = await startServer(() => ({ body: { success: true, countries: [] } }));
		const { inspector, events } = recorder();
		await clientFor(server, { inspector }).numbers.catalogCountries({ type: "temporary" });

		expect(events.map(([name]) => name)).toEqual(["request", "response", "body", "settled"]);
		const [request, response, body, settled] = events.map(([, e]) => e);
		expect(request?.labels).toEqual({ service: "numbers", op: "numbers.catalog_countries" });
		expect(request?.method).toBe("GET");
		expect(request?.url).toBe(`${server.url}/numbers/catalog/countries?type=temporary`);
		expect((request?.headers as Record<string, string>)["X-Client"]).toBe("sdk-node");
		expect(response?.status).toBe(200);
		expect(body?.parse_ok).toBe(true);
		expect(body?.raw_body).toBe('{"success":true,"countries":[]}');
		expect(settled?.outcome).toBe("ok");
		expect(new Set(events.map(([, e]) => e.request_id)).size).toBe(1);
	});

	it("istek gövdesi string olarak taşınır; yalnızca service ve op label'ı vardır", async () => {
		server = await startServer(() => ({ body: { success: true, job_id: "j", type: "hcaptcha", mode: "browser", status: "solved", solution: { token: "t" }, waited_ms: 1, price: 0, balance: 1 } }));
		const { inspector, events } = recorder();
		await clientFor(server, { inspector }).captchas.resolve({ type: "hcaptcha", website_url: "u", website_key: "k", mode: "browser" });
		const request = events[0]?.[1];
		expect(request?.body).toBe(JSON.stringify({ type: "hcaptcha", website_url: "u", website_key: "k", mode: "browser" }));
		expect(request?.labels).toEqual({ service: "captchas", op: "captchas.resolve" });
	});

	it("istemci label'ları eklenir ama service/op ezilemez; boş değerler atılır", async () => {
		server = await startServer();
		const { inspector, events } = recorder();
		await clientFor(server, { inspector, labels: { env: "test", op: "hacked", empty: "", nothing: undefined, n: 1 } }).account.balance();
		expect(events[0]?.[1].labels).toEqual({ env: "test", n: "1", service: "account", op: "account.balance" });
	});

	it("camelCase hook'lu gözlemci (onRequest, ...) kabul edilir; camelCase snake_case'e önceliklidir", async () => {
		server = await startServer(() => ({ body: { success: true, balance: 1 } }));
		const names: string[] = [];
		const inspector: Inspector = {
			onRequest: () => names.push("onRequest"),
			onResponse: () => names.push("onResponse"),
			onBody: () => names.push("onBody"),
			onSettled: () => names.push("onSettled"),
			on_request: () => names.push("on_request"),
		};
		await clientFor(server, { inspector }).account.balance();
		expect(names).toEqual(["onRequest", "onResponse", "onBody", "onSettled"]);
	});

	it("API hatası: error(phase: domain) ardından settled(error)", async () => {
		server = await startServer(() => ({ status: 402, body: errorBody("insufficient_balance") }));
		const { inspector, events } = recorder();
		await clientFor(server, { inspector }).numbers.rent({ type: "monthly", country: "US" }).catch(() => undefined);
		expect(events.map(([name]) => name)).toEqual(["request", "response", "body", "error", "settled"]);
		expect(events[3]?.[1].phase).toBe("domain");
		expect((events[3]?.[1].error as { code: string }).code).toBe("insufficient_balance");
		expect(events[4]?.[1].outcome).toBe("error");
	});

	it("ağ hatası: error(phase: network) + settled(error)", async () => {
		const dead = await startServer();
		const url = dead.url;
		await dead.close();
		server = await startServer();
		const { inspector, events } = recorder();
		await createClient({ apiKey: "k", baseUrl: url, inspector }).account.balance().catch(() => undefined);
		expect(events.map(([name]) => name)).toEqual(["request", "error", "settled"]);
		expect(events[1]?.[1].phase).toBe("network");
		expect(events[2]?.[1].outcome).toBe("error");
	});

	it("gözlemcinin fırlattığı hata ve reddedilen promise isteği etkilemez", async () => {
		server = await startServer(() => ({ body: { success: true, balance: 1 } }));
		const originalError = console.error;
		console.error = () => undefined;
		try {
			const inspector: Inspector = {
				on_request: () => {
					throw new Error("boom");
				},
				on_response: () => Promise.reject(new Error("rejected")),
			};
			const out = await clientFor(server, { inspector }).account.balance();
			expect(out.balance).toBe(1);
		} finally {
			console.error = originalError;
		}
	});

	it("yalnızca bazı metodları olan kısmi gözlemci kabul edilir; gözlemci olmadan da çalışır", async () => {
		server = await startServer(() => ({ body: { success: true, balance: 1 } }));
		const seen: string[] = [];
		await clientFor(server, { inspector: { on_settled: (e) => seen.push(e.outcome) } }).account.balance();
		expect(seen).toEqual(["ok"]);
		expect((await clientFor(server).account.balance()).balance).toBe(1);
	});
});
