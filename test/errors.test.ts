import { AxiosError } from "axios";
import { afterEach, describe, expect, it } from "vitest";
import {
	ApiError,
	AuthenticationError,
	ClearanceRestError,
	ConflictError,
	PermissionError,
	InsufficientBalanceError,
	NetworkError,
	NotFoundError,
	PreconditionFailedError,
	PriceLimitExceededError,
	ProviderUnavailableError,
	RateLimitError,
	RequestAbortedError,
	RequestTimeoutError,
	ServerError,
	SpendLimitExceededError,
	ValidationError,
} from "../src/index.js";
import { clientFor, errorBody, startServer } from "./helpers.js";
import type { TestServer } from "./helpers.js";

let server: TestServer | undefined;
afterEach(async () => {
	await server?.close();
	server = undefined;
});

const cases: Array<[number, string, new (...args: never[]) => ApiError]> = [
	[400, "validation_error", ValidationError],
	[400, "invalid_regex", ValidationError],
	[401, "invalid_api_key", AuthenticationError],
	[402, "insufficient_balance", InsufficientBalanceError],
	[402, "spend_limit_exceeded", SpendLimitExceededError],
	[402, "something_else", ApiError],
	[403, "team_suspended", PermissionError],
	[404, "number_not_found", NotFoundError],
	[409, "no_numbers_available", ConflictError],
	[412, "metadata_version_mismatch", PreconditionFailedError],
	[413, "metadata_too_large", ApiError],
	[429, "rate_limited", RateLimitError],
	[500, "internal_error", ServerError],
	[502, "upstream_error", ServerError],
	[503, "supply_unavailable", ProviderUnavailableError],
	[503, "provider_unavailable", ProviderUnavailableError],
	[503, "price_limit_exceeded", PriceLimitExceededError],
	[503, "platform_unavailable", ServerError],
];

describe("hata zarfı → tipli hata", () => {
	for (const [status, code, ErrorClass] of cases) {
		it(`${status} ${code} → ${ErrorClass.name}`, async () => {
			server = await startServer(() => ({ status, body: errorBody(code, `msg ${code}`, { a: 1 }) }));
			const error = await clientFor(server).account.balance().catch((e: unknown) => e);
			expect(error).toBeInstanceOf(ErrorClass);
			expect(error).toBeInstanceOf(ApiError);
			expect(error).toBeInstanceOf(ClearanceRestError);
			const typed = error as ApiError;
			expect(typed.code).toBe(code);
			expect(typed.status).toBe(status);
			expect(typed.message).toBe(`msg ${code}`);
			expect(typed.details).toEqual({ a: 1 });
			expect(typed.body).toEqual(errorBody(code, `msg ${code}`, { a: 1 }));
			expect(typed.requestId).toMatch(/^[0-9a-f-]{36}$/);
			expect(typed.name).toBe(ErrorClass.name);
		});
	}

	it("2xx + success:false de hata olur", async () => {
		server = await startServer(() => ({ body: errorBody("some_failure", "failed") }));
		const error = await clientFor(server).account.balance().catch((e: unknown) => e);
		expect(error).toBeInstanceOf(ApiError);
		expect((error as ApiError).status).toBe(200);
	});

	it("JSON olmayan hata gövdesi (ör. ara katman 502 HTML) ApiError'dur, code http_error", async () => {
		server = await startServer(() => ({ status: 502, raw: "<html>Bad gateway</html>", headers: { "content-type": "text/html" } }));
		const error = await clientFor(server).account.balance().catch((e: unknown) => e);
		expect(error).toBeInstanceOf(ServerError);
		expect((error as ApiError).code).toBe("http_error");
		expect((error as ApiError).status).toBe(502);
	});

	it("başarılı ama JSON olmayan yanıt ApiError(invalid_response)", async () => {
		server = await startServer(() => ({ raw: "ok", headers: { "content-type": "text/plain" } }));
		await expect(clientFor(server).account.balance()).rejects.toMatchObject({ name: "ApiError", code: "invalid_response", status: 200 });
	});

	it("bozuk JSON ApiError(invalid_response)", async () => {
		server = await startServer(() => ({ raw: "{nope", headers: { "content-type": "application/json" } }));
		await expect(clientFor(server).account.balance()).rejects.toMatchObject({ name: "ApiError", code: "invalid_response" });
	});
});

describe("girdi denetimi", () => {
	it("boş kimlik, istek atılmadan TypeError fırlatır", async () => {
		server = await startServer();
		const client = clientFor(server);
		expect(() => client.numbers.getItem("")).toThrow(TypeError);
		expect(() => client.emails.getAccount("")).toThrow(TypeError);
		expect(() => client.webhooks.getEndpoint("")).toThrow(TypeError);
		expect(server.requests).toHaveLength(0);
	});
});

describe("taşıma hataları", () => {
	it("bağlantı reddedilirse NetworkError", async () => {
		const dead = await startServer();
		const url = dead.url;
		await dead.close();
		const client = clientFor({ url } as never);
		const error = await client.account.balance().catch((e: unknown) => e);
		expect(error).toBeInstanceOf(NetworkError);
		expect((error as NetworkError).code).toBe("network_error");
		expect((error as NetworkError).status).toBeNull();
	});

	it("çağıranın AbortSignal'i RequestAbortedError üretir", async () => {
		server = await startServer(() => new Promise(() => undefined));
		const controller = new AbortController();
		const pending = clientFor(server).numbers.waitForSms({ number: "+1" }, { signal: controller.signal, timeout: 1000 });
		setTimeout(() => controller.abort(), 50);
		const error = await pending.catch((e: unknown) => e);
		expect(error).toBeInstanceOf(RequestAbortedError);
		expect(error).toBeInstanceOf(NetworkError);
		expect((error as RequestAbortedError).code).toBe("request_aborted");
	});

	it("istemci üst süresi dolarsa RequestTimeoutError (enjekte adapter)", async () => {
		const client = clientFor({ url: "http://127.0.0.1:1" } as never, {
			adapter: async (config) => {
				throw new AxiosError(`timeout of ${config.timeout}ms exceeded`, "ETIMEDOUT", config);
			},
		});
		const error = await client.numbers.waitForSms({ number: "+1" }, { timeout: 2000 }).catch((e: unknown) => e);
		expect(error).toBeInstanceOf(RequestTimeoutError);
		expect(error).toBeInstanceOf(NetworkError);
		expect(typeof (error as RequestTimeoutError).waitedMs).toBe("number");
		expect((error as RequestTimeoutError).code).toBe("request_timeout");
	});

	it("enjekte edilen adapter yanıtı olduğu gibi işlenir", async () => {
		const seen: Array<{ url?: string; headers?: unknown }> = [];
		const client = clientFor({ url: "http://api.test" } as never, {
			adapter: async (config) => {
				seen.push({ url: config.url, headers: config.headers });
				return { data: new TextEncoder().encode(JSON.stringify({ success: true, balance: 3 })).buffer, status: 200, statusText: "OK", headers: { "content-type": "application/json" }, config };
			},
		});
		const out = await client.account.balance();
		expect(out.balance).toBe(3);
		expect(seen[0]?.url).toBe("http://api.test/account/balance");
	});

	it("PreconditionFailedError.currentVersion ayrıntı yoksa null", async () => {
		server = await startServer(() => ({ status: 412, body: errorBody("metadata_version_mismatch") }));
		const error = await clientFor(server).numbers.updateItemMetadata("1", { a: 1 }, { ifMatch: 1 }).catch((e: unknown) => e);
		expect((error as PreconditionFailedError).currentVersion).toBeNull();
	});
});
