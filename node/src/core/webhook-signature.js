// Giden webhook imzası doğrulaması. Çalışma zamanından bağımsızdır (Web Crypto: Node ≥ 20,
// Cloudflare Workers, tarayıcı).
//
// `X-Webhook-Signature` = `v1=` + hex(HMAC-SHA256(secret, "<X-Webhook-Timestamp>.<ham gövde>")).

const { ChallengeRequestError } = require('../errors');

const encoder = new TextEncoder();
const DEFAULT_TOLERANCE_SEC = 300;

const hex = (buffer) => [ ...new Uint8Array(buffer) ].map((b) => b.toString(16).padStart(2, '0')).join('');

// `Headers`, düz nesne (Node `IncomingHttpHeaders` dahil, büyük/küçük harf duyarsız) ya da `Map`.
function headerValue(headers, name) {
	if (!headers) return undefined;
	if (typeof headers.get === 'function') return headers.get(name) ?? undefined;
	for (const [ key, value ] of Object.entries(headers)) {
		if (key.toLowerCase() === name) return Array.isArray(value) ? value[0] : value;
	}
	return undefined;
}

async function sign(secret, timestamp, rawBody) {
	const key = await globalThis.crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [ 'sign' ]);
	return `v1=${hex(await globalThis.crypto.subtle.sign('HMAC', key, encoder.encode(`${timestamp}.${rawBody}`)))}`;
}

/**
 * Teslimin imzasını ve zaman damgasını doğrular. Ham gövdeyi AYRIŞTIRMADAN verin.
 *
 * @param {string} rawBody - ham istek gövdesi (string)
 * @param {Headers|Record<string, string|string[]|undefined>} headers - istek başlıkları
 * @param {string} secret - endpoint'in `whsec_...` imza anahtarı
 * @param {object} [options]
 * @param {number} [options.toleranceSec=300] - zaman damgası toleransı (saniye)
 * @param {number} [options.nowSec] - testler için şimdiki zaman (saniye)
 * @returns {Promise<boolean>}
 */
async function verifySignature(rawBody, headers, secret, options = {}) {
	const { toleranceSec = DEFAULT_TOLERANCE_SEC, nowSec = Math.floor(Date.now() / 1000) } = options;
	const timestamp = headerValue(headers, 'x-webhook-timestamp');
	const signature = headerValue(headers, 'x-webhook-signature');
	if (!timestamp || !signature || typeof rawBody !== 'string') return false;
	if (!Number.isFinite(Number(timestamp)) || Math.abs(nowSec - Number(timestamp)) > toleranceSec) return false;

	const expected = await sign(secret, timestamp, rawBody);
	if (expected.length !== signature.length) return false;
	let mismatch = 0;
	for (let i = 0; i < expected.length; i += 1) mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
	return mismatch === 0;
}

/**
 * İmzayı doğrular ve olay zarfını (`{ id, type, created_at, data }`) döner; imza geçersizse ya da
 * gövde JSON değilse `ChallengeRequestError` fırlatır.
 */
async function constructEvent(rawBody, headers, secret, options = {}) {
	if (!(await verifySignature(rawBody, headers, secret, options))) {
		throw new ChallengeRequestError('invalid webhook signature', { service: 'webhooks', status: 400 });
	}
	try {
		return JSON.parse(rawBody);
	} catch (err) {
		throw new ChallengeRequestError('the webhook body is not JSON', { service: 'webhooks', status: 400, data: err });
	}
}

module.exports = { verifySignature, constructEvent, sign };
