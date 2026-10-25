// Paketin derlenmiş çıktısı (dist/esm, dist/cjs) `workerd` / `worker` / `browser` koşullarında ve Node'a özgü
// global'ler (`process`) olmadan aynı mantıkla gerçek bir HTTP sunucusuna istek atar. `npm test` önce `dist/`'i derler.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startServer } from "./helpers.js";
import type { TestServer } from "./helpers.js";

const root = join(import.meta.dirname, "..");

const body = `
	const events = [];
	const inspector = new Proxy({}, { get: (_, prop) => (typeof prop === "string" && prop.startsWith("on_") ? (payload) => events.push([prop, payload]) : undefined) });
	const client = sdk.createClient({ apiKey: "k", baseUrl: TARGET, inspector, labels: { app: "rt" } });
	const out = await client.numbers.listItems({ status: "ACTIVE" });
	const sms = await client.numbers.waitForSms({ number: "+1" }).catch((e) => ({ error: e.name + ":" + e.code }));
	const verified = await sdk.verifyWebhookSignature("{}", { "x-webhook-timestamp": "1", "x-webhook-signature": "v1=00" }, "s", { nowSec: 1 });
	process_out(JSON.stringify({ out, sms, verified, events: events.map(([name, p]) => ({ name, labels: p.labels, status: p.status, outcome: p.outcome })) }));
`;

const esmScript = (hideProcess: boolean) => `
	const TARGET = process.env.TARGET;
	const stdout = process.stdout;
	const print = (text) => stdout.write(text + "\\n");
	${hideProcess ? "Object.defineProperty(globalThis, 'process', { value: undefined, configurable: true });" : ""}
	const process_out = print;
	const sdk = await import("@clearance-rest/sdk");
	${body}
`;

const cjsScript = `
	const TARGET = process.env.TARGET;
	const process_out = (text) => process.stdout.write(text + "\\n");
	const sdk = require("@clearance-rest/sdk");
	(async () => { ${body} })().catch((err) => { console.error(err); process.exit(1); });
`;

function run(args: string[], target: string): Promise<{ out: { success: boolean }; sms: { error: string }; verified: boolean; events: Array<{ name: string; labels: Record<string, string>; status?: number; outcome?: string }> }> {
	return new Promise((resolve, reject) => {
		execFile(process.execPath, args, { cwd: root, env: { ...process.env, TARGET: target } }, (err, stdout, stderr) => {
			if (err) reject(new Error(`${args.join(" ")}: ${stderr}`));
			else resolve(JSON.parse(stdout.trim().split("\n").pop() as string));
		});
	});
}

let server: TestServer;
beforeAll(async () => {
	if (!existsSync(join(root, "dist", "esm", "index.js"))) throw new Error("dist/ yok: önce `npm run build` çalıştırın");
	server = await startServer((req) => (req.path === "/numbers/sms/wait" ? { body: { success: false, error: { code: "wait_timeout", message: "t" } } } : { body: { success: true, items: [], next_cursor: null } }));
});
afterAll(() => server.close());

const expectedEvents = ["on_request", "on_response", "on_body", "on_settled", "on_request", "on_response", "on_body", "on_error", "on_settled"];

describe("çalışma zamanı bağımsızlığı", () => {
	const variants: Array<[string, string[]]> = [
		["esm / node", ["--input-type=module", "-e"]],
		["esm / workerd koşulu", ["--conditions", "workerd", "--input-type=module", "-e"]],
		["esm / worker koşulu", ["--conditions", "worker", "--input-type=module", "-e"]],
		["esm / browser koşulu", ["--conditions", "browser", "--input-type=module", "-e"]],
	];

	for (const [label, flags] of variants) {
		it(`${label}: aynı mantık, aynı olaylar`, async () => {
			const result = await run([...flags, esmScript(false)], server.url);
			expect(result.out.success).toBe(true);
			expect(result.sms.error).toBe("WaitTimeoutError:wait_timeout");
			expect(result.verified).toBe(false);
			expect(result.events.map((e) => e.name)).toEqual(expectedEvents);
			expect(result.events[0]?.labels).toEqual({ app: "rt", service: "numbers", op: "numbers.list_items" });
			expect(result.events[1]?.status).toBe(200);
		});
	}

	it("esm: process global'i olmadan çalışır", async () => {
		const result = await run(["--input-type=module", "-e", esmScript(true)], server.url);
		expect(result.out.success).toBe(true);
		expect(result.events.map((e) => e.name)).toEqual(expectedEvents);
	});

	it("cjs: require() ile yüklenir ve aynı sonucu verir", async () => {
		for (const flags of [[], ["--conditions", "workerd"], ["--conditions", "browser"]]) {
			const result = await run([...flags, "-e", cjsScript], server.url);
			expect(result.out.success).toBe(true);
			expect(result.events.map((e) => e.name)).toEqual(expectedEvents);
		}
	});
});
