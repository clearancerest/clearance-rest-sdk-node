// Hata hiyerarşisi — her sınıf ayrı dosyada, hepsi ChallengeError'dan türer.
//
//   ChallengeError                 soyut taban (instanceof şemsiyesi)
//   ├─ ChallengeTimeoutError       süre doldu, beklenen şey hiç gelmedi
//   ├─ ChallengeProviderError      2captcha/capsolver/nonecap hata döndürdü / çözemedi
//   ├─ ChallengeNoResultError      yanıt geldi ama kod/token yok
//   └─ ChallengeRequestError       ağ / HTTP 4xx-5xx / geçersiz param / çağıran iptali
//      └─ ChallengePreconditionError  koşullu güncelleme reddedildi (HTTP 412, `If-Match` sürümü eski)

const ChallengeError = require('./challenge-error');
const ChallengeTimeoutError = require('./challenge-timeout-error');
const ChallengeProviderError = require('./challenge-provider-error');
const ChallengeNoResultError = require('./challenge-no-result-error');
const ChallengeRequestError = require('./challenge-request-error');
const ChallengePreconditionError = require('./challenge-precondition-error');

module.exports = {
	ChallengeError,
	ChallengeTimeoutError,
	ChallengeProviderError,
	ChallengeNoResultError,
	ChallengeRequestError,
	ChallengePreconditionError,
};
