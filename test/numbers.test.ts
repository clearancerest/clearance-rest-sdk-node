import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PreconditionFailedError, WaitTimeoutError, NotFoundError, InsufficientBalanceError } from "../src/index.js";
import type { NumberItem } from "../src/index.js";
import { clientFor, errorBody, startServer } from "./helpers.js";
import type { TestServer } from "./helpers.js";

const item = (id: string): Partial<NumberItem> => ({ id, phone_number: `+1${id}`, type: "temporary", status: "ACTIVE" });

let server: TestServer;
afterEach(() => server.close());

describe("numbers.catalog*", () => {
	beforeEach(async () => {
		server = await startServer();
	});

	it("countries / services / operators / prices / available yol ve sorguları eşler", async () => {
		const client = clientFor(server);

		await client.numbers.catalogCountries({ type: "temporary" });
		expect([server.last.method, server.last.path, server.last.query.get("type")]).toEqual(["GET", "/numbers/catalog/countries", "temporary"]);

		await client.numbers.catalogServices({ country: "GB" });
		expect([server.last.path, server.last.query.get("country")]).toEqual(["/numbers/catalog/services", "GB"]);

		await client.numbers.catalogServices({ country: "GB", q: "tele" });
		expect([server.last.query.get("country"), server.last.query.get("q")]).toEqual(["GB", "tele"]);

		await client.numbers.catalogServices();
		expect(server.last.query.toString()).toBe("");

		await client.numbers.catalogOperators({ country: "GB" });
		expect([server.last.path, server.last.query.get("country")]).toEqual(["/numbers/catalog/operators", "GB"]);

		await client.numbers.catalogPrices({ type: "monthly", country: "US", lineType: "mobile" });
		expect(server.last.path).toBe("/numbers/catalog/prices");
		expect(Object.fromEntries(server.last.query)).toEqual({ type: "monthly", country: "US", line_type: "mobile" });

		await client.numbers.catalogAvailable({ country: "US", areaCode: "415", mms: true, voice: false, contains: "55" });
		expect(server.last.path).toBe("/numbers/catalog/available");
		expect(Object.fromEntries(server.last.query)).toEqual({ country: "US", area_code: "415", mms: "true", voice: "false", contains: "55" });
	});
});

describe("numbers.rent / release / resend", () => {
	beforeEach(async () => {
		server = await startServer((req) => {
			if (req.path === "/numbers/rent") return { body: { success: true, item: item("1"), price: 0.5, balance: 9.5 } };
			if (req.path.endsWith("/release")) return { body: { success: true, item: item("1"), refunded: 0.5 } };
			return { body: { success: true } };
		});
	});

	it("rent POST /numbers/rent gövdeyi olduğu gibi gönderir", async () => {
		const out = await clientFor(server).numbers.rent({
			type: "temporary",
			country: "GB",
			service: "tg",
			operator: "o2",
			maxPrice: 0.5,
			metadata: { order: 7 },
		});
		expect(server.last.method).toBe("POST");
		expect(server.last.path).toBe("/numbers/rent");
		expect(server.last.json).toEqual({ type: "temporary", country: "GB", service: "tg", operator: "o2", max_price: 0.5, metadata: { order: 7 } });
		expect(server.last.headers["x-service-timeout"]).toBeUndefined();
		expect(out.price).toBe(0.5);
		expect(out.balance).toBe(9.5);
		expect(out.item.id).toBe("1");
	});

	it("release ve resend POST /numbers/items/:id/...", async () => {
		const client = clientFor(server);
		const released = await client.numbers.releaseItem("a/b c");
		expect([server.last.method, server.last.path]).toEqual(["POST", "/numbers/items/a%2Fb%20c/release"]);
		expect(released.refunded).toBe(0.5);
		await client.numbers.resendItem("n1");
		expect([server.last.method, server.last.path]).toEqual(["POST", "/numbers/items/n1/resend"]);
		expect(server.last.rawBody).toBe("");
		// Gövdesiz POST `Content-Type` göndermez (axios aksi hâlde form-urlencoded ekler, API 415 döner).
		expect(server.last.headers["content-type"]).toBeUndefined();
	});
});

describe("numbers.deviceClaim*", () => {
	beforeEach(async () => {
		server = await startServer((req) => {
			if (req.path === "/numbers/device/claim/rest") return { body: { success: true, token: "tok", expires_at: 1, qr_payload: "clearance-rest-numbers://claim?token=tok", apk_url: "https://api.example.test/numbers/device/download_apk" } };
			return { body: { success: true, mobile_claim_ticket: "tkt", expires_at: 1, ttl_ms: 60000, apk_url: "https://api.example.test/numbers/device/download_apk" } };
		});
	});

	it("deviceClaim ve deviceClaimTicket etiketi gövdede gönderir; apk_url yanıtta döner", async () => {
		const client = clientFor(server);
		const claim = await client.numbers.deviceClaim({ label: "office" });
		expect([server.last.method, server.last.path, server.last.json]).toEqual(["POST", "/numbers/device/claim/rest", { label: "office" }]);
		expect(claim.token).toBe("tok");
		expect(claim.apk_url).toContain("download_apk");
		const ticket = await client.numbers.deviceClaimTicket();
		expect([server.last.method, server.last.path]).toEqual(["POST", "/numbers/device/claim/ticket"]);
		expect(ticket.mobile_claim_ticket).toBe("tkt");
		expect(ticket.apk_url).toContain("download_apk");
	});
});

describe("numbers items", () => {
	it("list sorgu parametrelerini (dizi, metadata süzgeçleri) eşler", async () => {
		server = await startServer(() => ({ body: { success: true, items: [], next_cursor: null } }));
		await clientFor(server).numbers.listItems({
			limit: 10,
			cursor: "c1",
			status: ["ACTIVE", "OFFLINE"],
			type: "device",
			capability: "sms",
			phoneNumber: "+1555",
			metadata: { owner_id: "org_1", n: 2 },
			metadataAbsent: ["a", "b"],
		});
		expect(server.last.path).toBe("/numbers/items");
		expect(Object.fromEntries(server.last.query)).toEqual({
			limit: "10",
			cursor: "c1",
			status: "ACTIVE,OFFLINE",
			type: "device",
			capability: "sms",
			phone_number: "+1555",
			"metadata.owner_id": "org_1",
			"metadata.n": "2",
			metadata_absent: "a,b",
		});
	});

	it("get GET /numbers/items/:id", async () => {
		server = await startServer(() => ({ body: { success: true, item: item("7") } }));
		const out = await clientFor(server).numbers.getItem("7");
		expect(server.last.path).toBe("/numbers/items/7");
		expect(out.item.id).toBe("7");
	});

	it("updateMetadata PATCH + If-Match (sürüm tırnaklanır)", async () => {
		server = await startServer(() => ({ body: { success: true, item: item("7") } }));
		const client = clientFor(server);
		await client.numbers.updateItemMetadata("7", { a: 1, old: null }, { ifMatch: 3 });
		expect(server.last.method).toBe("PATCH");
		expect(server.last.path).toBe("/numbers/items/7");
		expect(server.last.json).toEqual({ metadata: { a: 1, old: null } });
		expect(server.last.headers["if-match"]).toBe('"3"');

		await client.numbers.updateItemMetadata("7", { a: 1 }, { ifMatch: "*" });
		expect(server.last.headers["if-match"]).toBe("*");
		await client.numbers.updateItemMetadata("7", { a: 1 }, { ifMatch: 'W/"4"' });
		expect(server.last.headers["if-match"]).toBe('W/"4"');
		await client.numbers.updateItemMetadata("7", { a: 1 });
		expect(server.last.headers["if-match"]).toBeUndefined();
	});

	it("412 metadata_version_mismatch → PreconditionFailedError(currentVersion)", async () => {
		server = await startServer(() => ({ status: 412, body: errorBody("metadata_version_mismatch", "mismatch", { current_version: 5 }) }));
		const error = await clientFor(server).numbers.updateItemMetadata("7", { a: 1 }, { ifMatch: 2 }).catch((e: unknown) => e);
		expect(error).toBeInstanceOf(PreconditionFailedError);
		expect((error as PreconditionFailedError).currentVersion).toBe(5);
		expect((error as PreconditionFailedError).code).toBe("metadata_version_mismatch");
		expect((error as PreconditionFailedError).status).toBe(412);
	});

	it("iterate cursor'ı izleyerek tüm öğeleri dolaşır", async () => {
		server = await startServer((req) => {
			const cursor = req.query.get("cursor");
			if (!cursor) return { body: { success: true, items: [item("1"), item("2")], next_cursor: "p2" } };
			if (cursor === "p2") return { body: { success: true, items: [], next_cursor: "p3" } };
			return { body: { success: true, items: [item("3")], next_cursor: null } };
		});
		const ids: string[] = [];
		for await (const entry of clientFor(server).numbers.iterateItems({ limit: 2, type: "temporary" })) ids.push(entry.id);
		expect(ids).toEqual(["1", "2", "3"]);
		expect(server.requests.map((r) => r.query.get("cursor"))).toEqual([null, "p2", "p3"]);
		expect(server.requests.every((r) => r.query.get("limit") === "2" && r.query.get("type") === "temporary")).toBe(true);
	});
});

describe("numbers.waitForSms", () => {
	it("sorgu ve X-Service-Timeout gönderir, eşleşen SMS'i döner", async () => {
		server = await startServer(() => ({
			body: { success: true, code: "123456", from: "Svc", to: "+1555", body: "Your code is 123456", message_id: "m1", received_at: "2026-10-25T10:00:00.000Z" },
		}));
		const out = await clientFor(server).numbers.waitForSms(
			{ number: "+1555", sender: "Svc", timestamp: new Date(1_700_000_000_000), matchRegex: "code", codeRegex: "(\\d{6})" },
			{ timeout: 5000 },
		);
		expect(server.last.path).toBe("/numbers/sms/wait");
		expect(Object.fromEntries(server.last.query)).toEqual({ number: "+1555", sender: "Svc", timestamp: "1700000000000", match_regex: "code", code_regex: "(\\d{6})" });
		expect(server.last.headers["x-service-timeout"]).toBe("5000");
		expect(out.code).toBe("123456");
	});

	it("mark_as_read'i gönderir ve yanıttaki durumu döner", async () => {
		server = await startServer(() => ({
			body: { success: true, code: null, from: "Svc", to: "+1555", body: "hi", message_id: "m1", received_at: "2026-10-25T10:00:00.000Z", mark_as_read: "scheduled" },
		}));
		const out = await clientFor(server).numbers.waitForSms({ number: "+1555", markAsRead: true });
		expect(server.last.query.get("mark_as_read")).toBe("true");
		expect(out.mark_as_read).toBe("scheduled");
	});

	it("HTTP 200 + wait_timeout → WaitTimeoutError", async () => {
		server = await startServer(() => ({ body: errorBody("wait_timeout", "No SMS arrived in time") }));
		const error = await clientFor(server).numbers.waitForSms({ number: "+1555" }, { timeout: 1000 }).catch((e: unknown) => e);
		expect(error).toBeInstanceOf(WaitTimeoutError);
		expect((error as WaitTimeoutError).code).toBe("wait_timeout");
		expect((error as WaitTimeoutError).status).toBe(200);
		expect((error as WaitTimeoutError).message).toBe("No SMS arrived in time");
	});
});

describe("hata eşlemesi (numbers)", () => {
	it("402 insufficient_balance ve 404 number_not_found tipli hatalardır", async () => {
		server = await startServer((req) =>
			req.path === "/numbers/rent" ? { status: 402, body: errorBody("insufficient_balance") } : { status: 404, body: errorBody("number_not_found") },
		);
		const client = clientFor(server);
		await expect(client.numbers.rent({ type: "monthly", country: "US" })).rejects.toBeInstanceOf(InsufficientBalanceError);
		await expect(client.numbers.getItem("x")).rejects.toBeInstanceOf(NotFoundError);
	});
});
