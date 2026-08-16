const ChallengeError = require('./challenge_error');

// Servis HTTP 200 ile yanıt verdi ama sarmaladığı sağlayıcı (capsolver,
// 2captcha, nonecap-browser) çözümü başarısız olarak işaretledi (`errorId`,
// `code: "ERROR_..."`, `status !== "solved"` gibi). Servisin kendisi bu
// durumu istisna saymadığı için (bkz. her servisin API.md'si) SDK bunu
// burada bir istisnaya çeviriyor.
class ProviderError extends ChallengeError {
	constructor( provider, code, description ) {
		const message = description || `${provider} sağlayıcısı hata döndürdü: ${code}`;

		super(message, { name: 'ProviderError', provider, code });
	}
}

module.exports = ProviderError;
