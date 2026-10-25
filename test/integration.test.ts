// Yerel api'ye karşı entegrasyon testi. `CLEARANCE_REST_BASE_URL` ve `CLEARANCE_REST_API_KEY` verilmişse çalışır,
// aksi halde atlanır. Yalnızca ücretsiz, salt okunur uçları çağırır.
import { describe, expect, it } from "vitest";
import { createClient } from "../src/index.js";

const baseUrl = process.env.CLEARANCE_REST_BASE_URL;
const apiKey = process.env.CLEARANCE_REST_API_KEY;

describe.skipIf(!baseUrl || !apiKey)("yerel api entegrasyonu", () => {
	const client = () => createClient({ apiKey, baseUrl });

	it("account.balance", async () => {
		const out = await client().account.balance();
		expect(out.success).toBe(true);
		expect(out.currency).toBe("USD");
		expect(typeof out.balance).toBe("number");
	});

	it("captchas.types", async () => {
		const out = await client().captchas.types();
		expect(out.types.length).toBeGreaterThan(0);
		expect(out.types.map((t) => t.type)).toContain("turnstile");
	});

	it("numbers.catalogCountries ve listItems", async () => {
		const countries = await client().numbers.catalogCountries({ type: "temporary" });
		expect(Array.isArray(countries.countries)).toBe(true);
		const items = await client().numbers.listItems({ limit: 1 });
		expect(Array.isArray(items.items)).toBe(true);
	});

	it("emails.listAccounts ve webhooks.eventTypes", async () => {
		expect(Array.isArray((await client().emails.listAccounts({ limit: 1 })).accounts)).toBe(true);
		const types = await client().webhooks.eventTypes();
		expect(types.event_types.map((t) => t.type)).toContain("number.rented");
	});

	it("geçersiz anahtar AuthenticationError", async () => {
		await expect(createClient({ apiKey: "cr_live_invalid", baseUrl }).account.balance()).rejects.toMatchObject({ name: "AuthenticationError", status: 401 });
	});
});
