import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startServer } from "./helpers.js";
import type { TestServer } from "./helpers.js";

let server: TestServer;
beforeEach(async () => {
	server = await startServer(() => ({ body: { success: true, balance: 2 } }));
	vi.resetModules();
});
afterEach(async () => {
	vi.unstubAllEnvs();
	await server.close();
});

describe("ortam değişkenli varsayılan istemci", () => {
	it("tembel servis nesneleri CLEARANCE_REST_API_KEY ve CLEARANCE_REST_BASE_URL ile ilk kullanımda kurulur", async () => {
		vi.stubEnv("CLEARANCE_REST_API_KEY", "cr_live_env");
		vi.stubEnv("CLEARANCE_REST_BASE_URL", server.url);
		const sdk = await import("../src/index.js");
		const out = await sdk.account.balance();
		expect(out.balance).toBe(2);
		expect(server.last.headers["x-api-key"]).toBe("cr_live_env");
		expect(server.last.headers["x-client"]).toBe("sdk-node");
		expect(sdk.defaultClient()).toBe(sdk.defaultClient());
	});

	it("createClient verilmeyen apiKey / baseUrl için ortama düşer; açık seçenekler kazanır", async () => {
		vi.stubEnv("CLEARANCE_REST_API_KEY", "cr_live_env");
		vi.stubEnv("CLEARANCE_REST_BASE_URL", server.url);
		const sdk = await import("../src/index.js");
		await sdk.createClient().account.balance();
		expect(server.last.headers["x-api-key"]).toBe("cr_live_env");
		await sdk.createClient({ apiKey: "explicit" }).account.balance();
		expect(server.last.headers["x-api-key"]).toBe("explicit");
	});

	it("ortam değişkeni yoksa import hata vermez, ilk kullanım ConfigurationError fırlatır", async () => {
		vi.stubEnv("CLEARANCE_REST_API_KEY", "");
		const sdk = await import("../src/index.js");
		await expect(async () => sdk.numbers.getItem("1")).rejects.toMatchObject({ name: "ConfigurationError" });
	});
});
