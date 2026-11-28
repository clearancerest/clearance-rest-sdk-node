import { afterEach, describe, expect, it } from "vitest";
import { InsufficientBalanceError, PriceLimitExceededError, ProviderUnavailableError, ValidationError, WaitTimeoutError } from "../src/index.js";
import { clientFor, errorBody, startServer } from "./helpers.js";
import type { TestServer } from "./helpers.js";

let server: TestServer;
afterEach(() => server.close());

const solved = { success: true, job_id: "j1", type: "turnstile", mode: null, status: "solved", solution: { token: "0.abc", user_agent: "UA" }, waited_ms: 1234, price: 0.003, balance: 9.997 };

describe("captchas.resolve", () => {
	it("POST /captchas/resolve gövdeyi olduğu gibi gönderir, X-Service-Timeout ekler, çözümü döner", async () => {
		server = await startServer(() => ({ body: solved }));
		const out = await clientFor(server).captchas.resolve({ type: "turnstile", website_url: "https://x.y", website_key: "0x4AAA", action: "login" }, { timeout: 30_000 });
		expect(server.last.method).toBe("POST");
		expect(server.last.path).toBe("/captchas/resolve");
		expect(server.last.json).toEqual({ type: "turnstile", website_url: "https://x.y", website_key: "0x4AAA", action: "login" });
		expect(server.last.headers["x-service-timeout"]).toBe("30000");
		expect(out.status).toBe("solved");
		expect(out.job_id).toBe("j1");
		expect(out.price).toBe(0.003);
		if (out.status === "solved") expect("token" in out.solution && out.solution.token).toBe("0.abc");
	});

	it("hcaptcha mode: browser gövdede gider; provider alanı yoktur", async () => {
		server = await startServer(() => ({ body: { ...solved, type: "hcaptcha", mode: "browser" } }));
		const out = await clientFor(server).captchas.resolve({ type: "hcaptcha", website_url: "https://x.y", website_key: "k", mode: "browser" });
		expect(server.last.json).toEqual({ type: "hcaptcha", website_url: "https://x.y", website_key: "k", mode: "browser" });
		expect(out.mode).toBe("browser");
	});

	it("status: failed yanıtı olduğu gibi döner (hata fırlatılmaz)", async () => {
		const body = { success: true, job_id: "j2", type: "turnstile", mode: null, status: "failed", error: { code: "captcha_unsolvable", message: "Could not solve" }, waited_ms: 10, price: 0, balance: 10 };
		server = await startServer(() => ({ body }));
		const out = await clientFor(server).captchas.resolve({ type: "turnstile", website_url: "https://x.y", website_key: "k" });
		expect(out).toEqual(body);
		if (out.status === "failed") expect(out.error.code).toBe("captcha_unsolvable");
	});

	it("çözüm sözleşmeye uymazsa ücretsiz failed ve invalid_solution döner (hata fırlatılmaz)", async () => {
		const body = { success: true, job_id: "j4", type: "turnstile", mode: null, status: "failed", error: { code: "invalid_solution", message: "the solver returned an incomplete solution" }, waited_ms: 10, price: 0, balance: 10 };
		server = await startServer(() => ({ body }));
		const out = await clientFor(server).captchas.resolve({ type: "turnstile", website_url: "https://x.y", website_key: "k" });
		expect(out.status).toBe("failed");
		if (out.status === "failed") expect([out.error.code, out.price]).toEqual(["invalid_solution", 0]);
	});

	it("status: timeout yanıtı olduğu gibi döner (wait_timeout fırlatılmaz)", async () => {
		const body = { success: true, job_id: "j3", type: "turnstile", mode: null, status: "timeout", waited_ms: 5000, price: 0, balance: 10 };
		server = await startServer(() => ({ body }));
		const out = await clientFor(server).captchas.resolve({ type: "turnstile", website_url: "https://x.y", website_key: "k" }, { timeout: 5000 });
		expect(out.status).toBe("timeout");
		expect(out.job_id).toBe("j3");
		expect(server.last.headers["x-service-timeout"]).toBe("5000");
	});

	it("success:false hata zarfı fırlatılır", async () => {
		server = await startServer(() => ({ body: errorBody("wait_timeout", "late") }));
		await expect(clientFor(server).captchas.resolve({ type: "turnstile", website_url: "u", website_key: "k" })).rejects.toBeInstanceOf(WaitTimeoutError);
	});

	it("400 validation_error → ValidationError (issues), 402, 503 ve en kısa süre sınırı tipli hatalar", async () => {
		server = await startServer((req) => {
			const type = (req.json as { type: string }).type;
			if (type === "recaptcha_v2") return { status: 400, body: errorBody("validation_error", "bad", { issues: [{ path: ["website_key"], message: "Required", code: "invalid_type" }] }) };
			if (type === "turnstile") return { status: 402, body: errorBody("insufficient_balance", "balance too low", { balance: 0.001, required: 0.003 }) };
			if (type === "funcaptcha") return { status: 503, body: errorBody("price_limit_exceeded") };
			if (type === "datadome") return { status: 400, body: errorBody("invalid_service_timeout", "too short", { min_ms: 10000 }) };
			return { status: 503, body: errorBody("provider_unavailable") };
		});
		const client = clientFor(server);
		const validation = await client.captchas.resolve({ type: "recaptcha_v2", website_url: "u" } as never).catch((e: unknown) => e);
		expect(validation).toBeInstanceOf(ValidationError);
		expect((validation as ValidationError).issues[0]?.path).toEqual(["website_key"]);
		const insufficient = await client.captchas.resolve({ type: "turnstile", website_url: "u", website_key: "k" }).catch((e: unknown) => e);
		expect(insufficient).toBeInstanceOf(InsufficientBalanceError);
		expect((insufficient as InsufficientBalanceError).details?.required).toBe(0.003);
		const priceLimit = await client.captchas.resolve({ type: "funcaptcha", website_url: "u", website_key: "k" }).catch((e: unknown) => e);
		expect(priceLimit).toBeInstanceOf(PriceLimitExceededError);
		expect((priceLimit as PriceLimitExceededError).status).toBe(503);
		const tooShort = await client.captchas.resolve({ type: "datadome", website_url: "u", captcha_url: "c", user_agent: "ua", proxy: "http://h:1" }, { timeout: 5000 }).catch((e: unknown) => e);
		expect(tooShort).toBeInstanceOf(ValidationError);
		expect((tooShort as ValidationError).code).toBe("invalid_service_timeout");
		expect((tooShort as ValidationError).details).toEqual({ min_ms: 10000 });
		const unavailable = await client.captchas.resolve({ type: "hcaptcha", website_url: "u", website_key: "k", mode: "browser" }).catch((e: unknown) => e);
		expect(unavailable).toBeInstanceOf(ProviderUnavailableError);
		expect((unavailable as ProviderUnavailableError).status).toBe(503);
	});
});

describe("captchas.types", () => {
	it("GET /captchas/types", async () => {
		server = await startServer(() => ({ body: { success: true, types: [{ type: "hcaptcha", description: "d", fields: [], solution_fields: ["token"], modes: ["browser"], price: { min_per_1000: 2.4, max_per_1000: 3 } }, { type: "datadome", description: "d", fields: [], solution_fields: ["cookies"], modes: [], price: null }] } }));
		const out = await clientFor(server).captchas.types();
		expect([server.last.method, server.last.path]).toEqual(["GET", "/captchas/types"]);
		expect(server.last.headers["x-service-timeout"]).toBeUndefined();
		expect(out.types[0]?.modes).toEqual(["browser"]);
		expect(out.types[0]?.price).toEqual({ min_per_1000: 2.4, max_per_1000: 3 });
		expect(out.types[1]?.price).toBeNull();
	});
});
