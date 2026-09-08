// resolve-outcome mekanizması — visa-slots-vfs'in src/utils/errors/resolve_outcome.js'i
// ile aynı desen, challenges yanıtları için.
//
// Bir parsed yanıt gövdesini bir kural listesine göre sınıflandırır: ilk eşleşen kural
// kazanır. Kural = [ matchFn, sonuç ]:
//   - 'ok'                    → gövdeyi olduğu gibi DÖNDÜR
//   - (data) => Error         → dönen hatayı (request_id damgalanmış) FIRLAT
//   - (data) => başka değer   → dönen değeri DÖNDÜR
// Hiçbir kural eşleşmezse ChallengeError fırlatılır.
//
// Fırlatılan her hataya, mümkünse @sqaft/reverse-client'ın parsed body'ye vurduğu
// korelasyon damgasından `request_id` taşınır (inspector'da "şu HTTP isteği → şu domain
// hatası" zinciri için). Çağıran taraf da kendi domain hatasını `resolveOutcome` ile ya
// da doğrudan `stampRequestId` ile aynı zincire bağlayabilir.

const { ChallengeError } = require('./errors');

let read_request_id;
try {
	({ read_request_id } = require('@sqaft/reverse-client'));
} catch {
	read_request_id = null;
}

function stampRequestId(error, data) {
	if (!error || typeof error !== 'object' || error.request_id !== undefined) return error;
	const rid = (read_request_id && read_request_id(data)) || (data && data.jobId) || null;
	if (rid) error.request_id = rid;
	return error;
}

/**
 * @param {any} data
 * @param {Array<[ (data:any)=>boolean, 'ok' | ((data:any)=>any) ]>} rules
 * @param {{ service?: string }} [ctx]
 */
function resolveOutcome(data, rules, ctx = {}) {
	for (const [match, result] of rules) {
		if (!match(data)) continue;
		if (result === 'ok') return data;
		if (typeof result === 'function') {
			const out = result(data);
			if (out instanceof Error) throw stampRequestId(out, data);
			return out;
		}
		return data;
	}

	throw stampRequestId(new ChallengeError('beklenmeyen challenge yanıtı', { service: ctx.service, data }), data);
}

module.exports = { resolveOutcome, stampRequestId };
