// `resolveOutcome` / `stampRequestId` public API'dir (README'de belgeli): SDK servisleri yanıtı
// `sendRequest(url, { rules })` ile kendi içinde sınıflandırır (bkz. src/core/sender.js); bu
// fonksiyonlar bir yanıt elde edildikten SONRA elle sınıflandırma yapan çağıranlar içindir.
//
// Rule şekli: `[ match, ErrorClass | 'tag' ]` — `match` bir `(data) => boolean`.
const { resolveRules, readRequestId } = require('./core/outcome');
const { ChallengeError } = require('./errors');

// Motor dışında sınıflandırırken korelasyon damgasını hataya elle taşır. `data.jobId` fallback'i
// clearance-rest'e özgü nicelik.
function stampRequestId(error, data) {
	if (!error || typeof error !== 'object' || error.request_id !== undefined) return error;
	const rid = readRequestId(data) || (data && data.jobId) || null;
	if (rid) error.request_id = rid;
	return error;
}

function resolveOutcome(data, rules, ctx = {}) {
	try {
		// Eşleşen kural bir string etiket döndürürse SDK sözleşmesi gövdeyi (`data`) döndürür —
		// etiketin kendisi çağırana sızmaz.
		resolveRules(data, rules, { ...ctx });
		return data;
	} catch (err) {
		if (err && err.name === 'UnmatchedOutcomeError') {
			// Hiçbir kural eşleşmezse SDK'nın kendi taban hatasını fırlat.
			throw stampRequestId(new ChallengeError('unexpected challenge response', { service: ctx.service, data }), data);
		}
		throw stampRequestId(err, data);
	}
}

module.exports = { resolveOutcome, stampRequestId };
