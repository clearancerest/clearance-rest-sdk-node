// Kimlik bilgisi / hassas alanları inspector'a giden gövdelerden siler. Motor hangi
// API'ye konuştuğunu bilmediği için gövde maskeleme çağıranın sorumluluğu —
// `create_client({ monitoring: { redact_body } })` ile geçilir (bkz. src/client.js).
//   - captcha task base64 görüntüsü (task.body), çözülen token'lar (token, solution,
//     gRecaptchaResponse), sağlayıcı apiKey'i
//   - e-posta/SMS içeriği (text, html) ve çıkarılan OTP kodu (code)
const REDACT_KEYS = new Set([
	'code', 'token', 'solution', 'grecaptcharesponse', 'grecaptcha_response',
	'apikey', 'api_key', 'clientkey', 'client_key', 'text', 'html', 'body',
]);
const MAX_STRING = 512;

function redactValue(key, value) {
	if (typeof value === 'string') {
		if (REDACT_KEYS.has(key.toLowerCase())) return `[REDACTED ${value.length}b]`;
		return value.length > MAX_STRING ? `${value.slice(0, MAX_STRING)}…[${value.length}b]` : value;
	}
	if (value && typeof value === 'object') return redactDeep(value);
	return value;
}

function redactDeep(obj) {
	if (Array.isArray(obj)) return obj.map((v) => redactValue('', v));
	const out = {};
	for (const [k, v] of Object.entries(obj)) out[k] = redactValue(k, v);
	return out;
}

const redact_body = ({ body }) => {
	if (typeof body !== 'string' || body === '') return body;
	try {
		return JSON.stringify(redactDeep(JSON.parse(body)));
	} catch {
		return body.length > MAX_STRING ? `${body.slice(0, MAX_STRING)}…[${body.length}b]` : body;
	}
};

module.exports = { redact_body };
