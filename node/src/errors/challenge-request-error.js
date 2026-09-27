const ChallengeError = require('./challenge-error');

// Taşıma / protokol düzeyi hata: ağ isteği başarısız, HTTP 4xx/5xx, geçersiz
// parametre (ör. eksik `number`/`task`), ya da çağıranın `AbortSignal`'i ile iptal.
// Sağlayıcının çözememesi (ChallengeProviderError) ya da sürenin dolması
// (ChallengeTimeoutError) BUNDAN farklıdır — onlarda servis düzgün çalıştı.
module.exports = class ChallengeRequestError extends ChallengeError {
	constructor(message, options = {}) {
		super(message, options);
		this.name = 'ChallengeRequestError';
	}
};
