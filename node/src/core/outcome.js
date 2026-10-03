// Yanıt sınıflandırma (resolve-outcome) ve istek korelasyonu için çalışma zamanından bağımsız
// yardımcılar (Node, Cloudflare Workers, tarayıcı). Kural şekli: `[ match, ErrorClass | 'tag' ]`;
// ilk eşleşen kural kazanır — sınıf ise `new Class(body, meta)` fırlatılır, string ise etiket döner.
//
// `Symbol.for` BİLİNÇLİ: aynı sembole düşen başka bir kopya (ör. tüketicinin kendi HTTP
// istemcisinin korelasyon damgası okuyucusu) damgayı ve "raporlandı" işaretini okuyabilir.

const REQUEST_ID = Symbol.for('sqaft.reverse_client.request_id');
const REPORTED = Symbol.for('sqaft.reverse_client.reported');

class UnmatchedOutcomeError extends Error {
	constructor(body, meta) {
		super('Hiçbir outcome kuralı eşleşmedi.');
		this.name = 'UnmatchedOutcomeError';
		this.response = body;
		this.status = meta?.status;
	}
}

function resolveRules(body, rules, meta) {
	for (const [ match, result ] of rules) {
		if (!match(body, meta)) continue;
		if (typeof result === 'string') return result;
		throw new result(body, meta);
	}
	throw new UnmatchedOutcomeError(body, meta);
}

const newRequestId = () => globalThis.crypto.randomUUID();

// Bir değeri (tipik olarak parsed response body'si) korelasyon id'siyle damgalar; `enumerable:
// false` olduğundan JSON.stringify ve Object.keys damgayı görmez.
function stampBody(value, requestId) {
	if (!value || typeof value !== 'object') return value;
	try {
		Object.defineProperty(value, REQUEST_ID, { value: requestId, enumerable: false, configurable: true });
	} catch {
		// donmuş gövde — damgalanamaz
	}
	return value;
}

const readRequestId = (value) => value?.[REQUEST_ID];

// Bir hatayı "bu istek için domain hatası olarak zaten raporlandı" diye işaretler.
function markReported(error) {
	if (error && typeof error === 'object') {
		try {
			Object.defineProperty(error, REPORTED, { value: true, enumerable: false, configurable: true });
		} catch {
			// donmuş hata
		}
	}
	return error;
}

module.exports = { REQUEST_ID, REPORTED, UnmatchedOutcomeError, resolveRules, newRequestId, stampBody, readRequestId, markReported };
