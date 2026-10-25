import { createHmac } from "node:crypto";
import { afterEach, describe, expect, it } from "vitest";
import { WebhookSignatureError, constructWebhookEvent, signWebhookPayload, verifyWebhookSignature } from "../src/index.js";
import { clientFor, errorBody, startServer } from "./helpers.js";
import type { TestServer } from "./helpers.js";

let server: TestServer;
afterEach(() => server?.close());

const endpoint = { id: "w1", url: "https://example.com/hook", description: null, event_types: ["number.*"], enabled: true, disabled_reason: null, consecutive_failures: 0 };

describe("webhooks uçları", () => {
	it("eventTypes ve endpoints.* yol / metot / gövde eşlemesi", async () => {
		server = await startServer((req) => {
			if (req.method === "POST" && req.path === "/webhooks/endpoints") return { status: 201, body: { success: true, endpoint: { ...endpoint, secret: "whsec_x" } } };
			if (req.path.endsWith("/test")) return { status: 202, body: { success: true, delivery_id: "d1" } };
			if (req.path.endsWith("/rotate-secret")) return { body: { success: true, endpoint: { ...endpoint, secret: "whsec_y" } } };
			if (req.path === "/webhooks/endpoints") return { body: { success: true, endpoints: [endpoint] } };
			if (req.path === "/webhooks/event-types") return { body: { success: true, event_types: [{ type: "number.rented", description: "d", opt_in: false }] } };
			if (req.method === "DELETE") return { body: { success: true } };
			return { body: { success: true, endpoint } };
		});
		const client = clientFor(server);

		expect((await client.webhooks.eventTypes()).event_types[0]?.type).toBe("number.rented");
		expect(server.last.path).toBe("/webhooks/event-types");

		await client.webhooks.listEndpoints();
		expect([server.last.method, server.last.path]).toEqual(["GET", "/webhooks/endpoints"]);

		const created = await client.webhooks.createEndpoint({ url: "https://example.com/hook", eventTypes: ["number.*", "email.received"], description: "d", enabled: true, secret: "s".repeat(16) });
		expect([server.last.method, server.last.path]).toEqual(["POST", "/webhooks/endpoints"]);
		expect(server.last.json).toEqual({ url: "https://example.com/hook", event_types: ["number.*", "email.received"], description: "d", enabled: true, secret: "s".repeat(16) });
		expect(created.endpoint.secret).toBe("whsec_x");

		await client.webhooks.getEndpoint("w1");
		expect([server.last.method, server.last.path]).toEqual(["GET", "/webhooks/endpoints/w1"]);

		await client.webhooks.updateEndpoint("w1", { enabled: true, description: null });
		expect([server.last.method, server.last.path]).toEqual(["PATCH", "/webhooks/endpoints/w1"]);
		expect(server.last.json).toEqual({ enabled: true, description: null });

		await client.webhooks.deleteEndpoint("w1");
		expect([server.last.method, server.last.path]).toEqual(["DELETE", "/webhooks/endpoints/w1"]);

		expect((await client.webhooks.rotateSecret("w1")).endpoint.secret).toBe("whsec_y");
		expect([server.last.method, server.last.path]).toEqual(["POST", "/webhooks/endpoints/w1/rotate-secret"]);

		expect((await client.webhooks.testEndpoint("w1")).delivery_id).toBe("d1");
		expect([server.last.method, server.last.path]).toEqual(["POST", "/webhooks/endpoints/w1/test"]);
	});

	it("deliveries list / iterate / get / retry", async () => {
		const delivery = (id: string) => ({ id, endpoint_id: "w1", event_id: "e", event_type: "number.rented", status: "failed", attempt: 1 });
		server = await startServer((req) => {
			if (req.path === "/webhooks/endpoints/w1/deliveries") {
				return req.query.get("cursor") ? { body: { success: true, deliveries: [delivery("d2")], next_cursor: null } } : { body: { success: true, deliveries: [delivery("d1")], next_cursor: "c2" } };
			}
			if (req.path.endsWith("/retry")) return { body: { success: true } };
			return { body: { success: true, delivery: { ...delivery("d1"), payload: {} } } };
		});
		const client = clientFor(server);

		await client.webhooks.listDeliveries("w1", { status: "failed", limit: 2, cursor: "c0" });
		expect(Object.fromEntries(server.last.query)).toEqual({ status: "failed", limit: "2", cursor: "c0" });

		const ids: string[] = [];
		for await (const entry of client.webhooks.iterateDeliveries("w1", { status: "failed" })) ids.push(entry.id);
		expect(ids).toEqual(["d1", "d2"]);

		await client.webhooks.getDelivery("d1");
		expect([server.last.method, server.last.path]).toEqual(["GET", "/webhooks/deliveries/d1"]);
		await client.webhooks.retryDelivery("d1");
		expect([server.last.method, server.last.path]).toEqual(["POST", "/webhooks/deliveries/d1/retry"]);
	});

	it("409 webhook_endpoint_disabled → ConflictError", async () => {
		server = await startServer(() => ({ status: 409, body: errorBody("webhook_endpoint_disabled") }));
		await expect(clientFor(server).webhooks.testEndpoint("w1")).rejects.toMatchObject({ name: "ConflictError", code: "webhook_endpoint_disabled" });
	});
});

// Sabit test vektörü: HMAC-SHA256("whsec_test", "1700000000.{\"id\":\"evt_1\"}"); core'un imza testiyle aynı biçim.
const SECRET = "whsec_test";
const TS = 1_700_000_000;
const BODY = '{"id":"evt_1"}';
const VECTOR = `v1=${createHmac("sha256", SECRET).update(`${TS}.${BODY}`).digest("hex")}`;

describe("webhook imzası", () => {
	it("imza biçimi v1=<hex HMAC-SHA256(secret, timestamp.body)>", async () => {
		expect(VECTOR).toBe("v1=c89214b5b5da833daed6f0b8c5bb6bd58cea9022bd80ccc78230f3942d632925");
		expect(await signWebhookPayload(SECRET, TS, BODY)).toBe(VECTOR);
		expect(await signWebhookPayload(SECRET, String(TS), BODY)).toBe(VECTOR);
	});

	it("verifySignature: geçerli, değiştirilmiş gövde, yanlış anahtar, eksik başlık, tolerans", async () => {
		const headers = { "x-webhook-timestamp": String(TS), "x-webhook-signature": VECTOR };
		expect(await verifyWebhookSignature(BODY, headers, SECRET, { nowSec: TS + 10 })).toBe(true);
		expect(await verifyWebhookSignature(`${BODY} `, headers, SECRET, { nowSec: TS })).toBe(false);
		expect(await verifyWebhookSignature(BODY, headers, "other", { nowSec: TS })).toBe(false);
		expect(await verifyWebhookSignature(BODY, headers, SECRET, { nowSec: TS + 301 })).toBe(false);
		expect(await verifyWebhookSignature(BODY, headers, SECRET, { nowSec: TS + 301, toleranceSec: 600 })).toBe(true);
		expect(await verifyWebhookSignature(BODY, { "x-webhook-timestamp": String(TS) }, SECRET, { nowSec: TS })).toBe(false);
		expect(await verifyWebhookSignature(BODY, { "x-webhook-signature": VECTOR }, SECRET, { nowSec: TS })).toBe(false);
		expect(await verifyWebhookSignature(BODY, { ...headers, "x-webhook-signature": "v1=short" }, SECRET, { nowSec: TS })).toBe(false);
		expect(await verifyWebhookSignature(BODY, { ...headers, "x-webhook-timestamp": "abc" }, SECRET, { nowSec: TS })).toBe(false);
	});

	it("başlıklar büyük / küçük harf duyarsız; Headers, Map benzeri ve dizi değerleri kabul edilir", async () => {
		const now = { nowSec: TS };
		expect(await verifyWebhookSignature(BODY, { "X-Webhook-Timestamp": String(TS), "X-Webhook-Signature": VECTOR }, SECRET, now)).toBe(true);
		expect(await verifyWebhookSignature(BODY, new Headers({ "X-Webhook-Timestamp": String(TS), "X-Webhook-Signature": VECTOR }), SECRET, now)).toBe(true);
		expect(await verifyWebhookSignature(BODY, { "x-webhook-timestamp": [String(TS)], "x-webhook-signature": [VECTOR] }, SECRET, now)).toBe(true);
	});

	it("constructEvent doğrulanmış olay zarfını döner; geçersiz imza / JSON olmayan gövde WebhookSignatureError", async () => {
		const payload = JSON.stringify({ id: "evt_2", type: "balance.low", created_at: "2026-10-25T10:00:00.000Z", data: { team_id: "t", balance: 1, threshold: 5, currency: "USD" } });
		const ts = Math.floor(Date.now() / 1000);
		const headers = { "x-webhook-timestamp": String(ts), "x-webhook-signature": await signWebhookPayload(SECRET, ts, payload) };
		const event = await constructWebhookEvent(payload, headers, SECRET);
		expect(event.type).toBe("balance.low");
		if (event.type === "balance.low") expect(event.data.threshold).toBe(5);

		await expect(constructWebhookEvent(`${payload} `, headers, SECRET)).rejects.toMatchObject({ code: "invalid_signature" });
		const notJson = "not json";
		const badHeaders = { "x-webhook-timestamp": String(ts), "x-webhook-signature": await signWebhookPayload(SECRET, ts, notJson) };
		const error = await constructWebhookEvent(notJson, badHeaders, SECRET).catch((e: unknown) => e);
		expect(error).toBeInstanceOf(WebhookSignatureError);
		expect((error as WebhookSignatureError).code).toBe("invalid_payload");
	});

	it("client.webhooks üzerindeki yardımcılar aynı işlevlerdir", async () => {
		server = await startServer();
		const { webhooks } = clientFor(server);
		const headers = { "x-webhook-timestamp": String(TS), "x-webhook-signature": VECTOR };
		expect(await webhooks.verifySignature(BODY, headers, SECRET, { nowSec: TS })).toBe(true);
		expect(await webhooks.signPayload(SECRET, TS, BODY)).toBe(VECTOR);
		expect(server.requests).toHaveLength(0);
	});
});
