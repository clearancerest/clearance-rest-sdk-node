// Geriye dönük uyum sarmalayıcısı. Asıl `resolve_outcome` mekanizması artık
// `@sqaft/reverse-client`'ta ve SDK servisleri onu `sendRequest(url, { rules })` ile
// MOTOR İÇİNDE çalıştırıyor (bkz. src/services/*.js). Bu modül yalnızca:
//   - eski `resolveOutcome` / `stampRequestId` isimlerini koruyor (public API, README'de belgeli),
//   - motor DIŞINDAN (bir yanıt elde edildikten sonra) elle sınıflandırma yapan çağıranlar için.
//
// Not: rule şekli artık paketinki — `[ match, ErrorClass | 'tag' ]`. Eski `(d) => Error`
// factory şekli DESTEKLENMİYOR.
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
		// Paket bir eşleşmede string outcome etiketi döner; eski SDK sözleşmesi her
		// eşleşmede GÖVDEYİ döndürüyordu — uyum için etiketi yutup `data` döndürüyoruz.
		resolve_outcome(data, rules, { ...ctx });
		return data;
	} catch (err) {
		if (err && err.name === 'UnmatchedOutcomeError') {
			// Paketin generic hatası yerine SDK'nın tabanını fırlat (eski davranış).
			throw stampRequestId(
				new ChallengeError('beklenmeyen challenge yanıtı', { service: ctx.service, data }),
				data,
			);
		}
		throw stampRequestId(err, data);
	}
}

module.exports = { resolveOutcome, stampRequestId };
