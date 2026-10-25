// Giden webhook imzası doğrulaması. Web Crypto kullanır (Node ≥ 20, Cloudflare Workers, tarayıcı).
//
// `X-Webhook-Signature` = `v1=` + hex(HMAC-SHA256(secret, "<X-Webhook-Timestamp>.<ham gövde>")).

import { WebhookSignatureError } from "./errors.js";
import type { WebhookEvent } from "./types.js";

const encoder = new TextEncoder();
export const DEFAULT_TOLERANCE_SEC = 300;

/** `Headers`, düz nesne (Node `IncomingHttpHeaders` dahil; büyük / küçük harf duyarsız) ya da `Map`. */
export type HeadersLike =
	| { get(name: string): string | null | undefined }
	| Record<string, string | readonly string[] | undefined>;

export interface VerifyOptions {
	/** Zaman damgası toleransı (saniye, varsayılan 300). */
	toleranceSec?: number;
	/** Testler için şimdiki zaman (saniye). */
	nowSec?: number;
}

const hex = (buffer: ArrayBuffer): string => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");

function headerValue(headers: HeadersLike | undefined, name: string): string | undefined {
	if (!headers) return undefined;
	if (typeof (headers as { get?: unknown }).get === "function") return (headers as { get(name: string): string | null | undefined }).get(name) ?? undefined;
	for (const [key, value] of Object.entries(headers as Record<string, string | readonly string[] | undefined>)) {
		if (key.toLowerCase() === name) return Array.isArray(value) ? (value[0] as string | undefined) : (value as string | undefined);
	}
	return undefined;
}

/** Bir teslimin `X-Webhook-Signature` değerini üretir (`v1=<hex>`). Test ve yerel geliştirme içindir. */
export async function signWebhookPayload(secret: string, timestampSec: number | string, rawBody: string): Promise<string> {
	const key = await globalThis.crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
	return `v1=${hex(await globalThis.crypto.subtle.sign("HMAC", key, encoder.encode(`${timestampSec}.${rawBody}`)))}`;
}

/**
 * Teslimin imzasını ve zaman damgasını doğrular (sabit zamanlı karşılaştırma). Ham gövdeyi AYRIŞTIRMADAN verin.
 *
 * @param rawBody ham istek gövdesi
 * @param headers istek başlıkları (`X-Webhook-Timestamp`, `X-Webhook-Signature`)
 * @param secret endpoint'in `whsec_...` imza anahtarı
 */
export async function verifySignature(rawBody: string, headers: HeadersLike, secret: string, options: VerifyOptions = {}): Promise<boolean> {
	const { toleranceSec = DEFAULT_TOLERANCE_SEC, nowSec = Math.floor(Date.now() / 1000) } = options;
	const timestamp = headerValue(headers, "x-webhook-timestamp");
	const signature = headerValue(headers, "x-webhook-signature");
	if (!timestamp || !signature || typeof rawBody !== "string") return false;
	if (!Number.isFinite(Number(timestamp)) || Math.abs(nowSec - Number(timestamp)) > toleranceSec) return false;

	const expected = await signWebhookPayload(secret, timestamp, rawBody);
	if (expected.length !== signature.length) return false;
	let mismatch = 0;
	for (let i = 0; i < expected.length; i += 1) mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
	return mismatch === 0;
}

/**
 * İmzayı doğrular ve olay zarfını (`{ id, type, created_at, data }`) döner. İmza geçersizse ya da gövde JSON
 * değilse `WebhookSignatureError` fırlatır.
 */
export async function constructEvent(rawBody: string, headers: HeadersLike, secret: string, options: VerifyOptions = {}): Promise<WebhookEvent> {
	if (!(await verifySignature(rawBody, headers, secret, options))) {
		throw new WebhookSignatureError("Invalid webhook signature", "invalid_signature");
	}
	try {
		return JSON.parse(rawBody) as WebhookEvent;
	} catch (cause) {
		throw new WebhookSignatureError("The webhook body is not valid JSON", "invalid_payload", cause);
	}
}
