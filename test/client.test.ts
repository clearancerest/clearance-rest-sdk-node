import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ConfigurationError, createClient } from "../src/index.js";
import { clientFor, startServer } from "./helpers.js";
import type { TestServer } from "./helpers.js";

let server: TestServer;
beforeEach(async () => {
	server = await startServer((req) => {
		if (req.path === "/account/balance") return { body: { success: true, balance: 1, held: 0, currency: "USD", project: { spent_today: 0, spent_this_week: 0, spent_this_month: 0, daily_limit: null, weekly_limit: null, monthly_limit: null }, mcp_token: null } };
		if (req.path === "/numbers/sms/wait") return { body: { success: true, code: "1", from: "a", to: "b", body: "c", message_id: "m", received_at: "t" } };
		return { body: { success: true } };
	});
});
afterEach(() => server.close());

describe("createClient", () => {
	it("her istekte X-Client ve X-API-Key gönderir", async () => {
		await clientFor(server).account.balance();
		expect(server.last.method).toBe("GET");
		expect(server.last.path).toBe("/account/balance");
		expect(server.last.headers["x-client"]).toBe("sdk-node");
		expect(server.last.headers["x-api-key"]).toBe("cr_live_test");
		expect(server.last.headers["accept"]).toBe("application/json");
	});

	it("headers içinde Authorization varsa apiKey zorunlu değildir (internal kullanım)", async () => {
		const client = createClient({
			baseUrl: server.url,
			headers: { Authorization: "Bearer internal", "X-Project-Id": "p1", "X-Mcp-Token-Id": "t1" },
		});
		await client.account.balance();
		expect(server.last.headers["authorization"]).toBe("Bearer internal");
		expect(server.last.headers["x-project-id"]).toBe("p1");
		expect(server.last.headers["x-mcp-token-id"]).toBe("t1");
		expect(server.last.headers["x-api-key"]).toBeUndefined();
		expect(server.last.headers["x-client"]).toBe("sdk-node");
	});

	it("authorization başlığı küçük harfle de tanınır", () => {
		expect(() => createClient({ headers: { authorization: "Bearer x" } })).not.toThrow();
	});

	it("API anahtarı da Authorization da yoksa ConfigurationError fırlatır", () => {
		const saved = process.env.CLEARANCE_REST_API_KEY;
		delete process.env.CLEARANCE_REST_API_KEY;
		try {
			expect(() => createClient({ baseUrl: server.url })).toThrow(ConfigurationError);
		} finally {
			if (saved !== undefined) process.env.CLEARANCE_REST_API_KEY = saved;
		}
	});

	it("X-Client ezilemez; istemci ve çağrı başlıkları birleşir", async () => {
		const client = clientFor(server, { headers: { "X-Client": "other", "X-Trace": "a" } });
		await client.account.balance({ headers: { "X-Trace": "b", "X-Extra": "1" } });
		expect(server.last.headers["x-client"]).toBe("sdk-node");
		expect(server.last.headers["x-trace"]).toBe("b");
		expect(server.last.headers["x-extra"]).toBe("1");
	});

	it("baseUrl sondaki eğik çizgileri ve yol önekini destekler", async () => {
		await clientFor(server, { baseUrl: `${server.url}//` }).account.balance();
		expect(server.last.path).toBe("/account/balance");
		await clientFor(server, { baseUrl: `${server.url}/gateway/` }).account.balance();
		expect(server.last.path).toBe("/gateway/account/balance");
	});

	it("X-Service-Timeout yalnızca bekleme uçlarında gönderilir (varsayılan 120000)", async () => {
		const client = clientFor(server);
		await client.account.balance();
		expect(server.last.headers["x-service-timeout"]).toBeUndefined();
		await client.numbers.waitForSms({ number: "+1" });
		expect(server.last.headers["x-service-timeout"]).toBe("120000");
	});

	it("timeout seçeneği varsayılanı, çağrı seçeneği ise istemci değerini ezer", async () => {
		const client = clientFor(server, { timeout: 45_000 });
		await client.numbers.waitForSms({ number: "+1" });
		expect(server.last.headers["x-service-timeout"]).toBe("45000");
		await client.numbers.waitForSms({ number: "+1" }, { timeout: 5000 });
		expect(server.last.headers["x-service-timeout"]).toBe("5000");
	});

	it("istemci üst süreleri: bekleme dışı requestTimeout (30000), bekleme çağrıları sunucu süresi + graceMs", async () => {
		const timeouts: Array<number | undefined> = [];
		const adapter = async (config: import("axios").InternalAxiosRequestConfig) => {
			timeouts.push(config.timeout);
			return { data: new TextEncoder().encode('{"success":true}').buffer, status: 200, statusText: "OK", headers: { "content-type": "application/json" }, config };
		};
		const client = createClient({ apiKey: "k", adapter });
		await client.account.balance();
		await client.numbers.waitForSms({ number: "+1" }, { timeout: 10_000 });
		await client.numbers.waitForSms({ number: "+1" });
		const custom = createClient({ apiKey: "k", adapter, requestTimeout: 5000, graceMs: 1000, timeout: 20_000 });
		await custom.account.balance();
		await custom.emails.wait();
		expect(timeouts).toEqual([30_000, 25_000, 135_000, 5000, 21_000]);
	});

	it("gövdesi olan istekler JSON gönderir", async () => {
		await clientFor(server).numbers.rent({ type: "monthly", country: "US" });
		expect(server.last.headers["content-type"]).toContain("application/json");
		expect(server.last.json).toEqual({ type: "monthly", country: "US" });
	});

	it("account.balance GET /account/balance", async () => {
		const out = await clientFor(server).account.balance();
		expect(out.balance).toBe(1);
		expect(out.project.daily_limit).toBeNull();
		expect(out.project.weekly_limit).toBeNull();
	});
});
