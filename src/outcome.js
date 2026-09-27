// `resolve_outcome` mekanizması `@sqaft/reverse-client`'ta yaşar; SDK servisleri onu
// `sendRequest(url, { rules })` ile MOTOR İÇİNDE çalıştırır (bkz. src/services/*.js). Bu
// modül `resolveOutcome` / `stampRequestId`'i public API olarak export eder (README'de
// belgeli), motor DIŞINDAN (bir yanıt elde edildikten sonra) elle sınıflandırma yapan
// çağıranlar için.
//
// Rule şekli: `[ match, ErrorClass | 'tag' ]` — `match` bir `(data) => boolean`.
const { resolve_outcome } = require('@sqaft/reverse-client');
const { ChallengeError } = require('./errors');

let read_request_id;
try {
	({ read_request_id } = require('@sqaft/reverse-client'));
} catch {
	read_request_id = null;
}

// Motor dışında sınıflandırırken korelasyon damgasını hataya elle taşır (motor içinde
// çalışınca bunu motor yapıyor). `data.jobId` fallback'i clearance-rest'e özgü nicelik.
function stampRequestId(error, data) {
	if (!error || typeof error !== 'object' || error.request_id !== undefined) return error;
	const rid = (read_request_id && read_request_id(data)) || (data && data.jobId) || null;
	if (rid) error.request_id = rid;
	return error;
}

function resolveOutcome(data, rules, ctx = {}) {
	try {
		// Eşleşen kural bir string etiket döndürürse SDK sözleşmesi gövdeyi (`data`)
		// döndürür — etiketin kendisi çağırana sızmaz.
		resolve_outcome(data, rules, { ...ctx });
		return data;
	} catch (err) {
		if (err && err.name === 'UnmatchedOutcomeError') {
			// Hiçbir kural eşleşmezse SDK'nın kendi taban hatasını fırlat.
			throw stampRequestId(
				new ChallengeError('beklenmeyen challenge yanıtı', { service: ctx.service, data }),
				data,
			);
		}
		throw stampRequestId(err, data);
	}
}

module.exports = { resolveOutcome, stampRequestId };
