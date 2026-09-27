const ChallengeError = require('./challenge-error');

// Harici captcha sağlayıcısı (2captcha / capsolver / nonecap / nonecap-browser) bir
// hata döndürdü ya da challenge'ı çözemedi. `message` sağlayıcının kendi ham hata
// metnini/kodunu taşır (hangi görev, hangi kod — teşhis için değerli). `provider`
// hangi sağlayıcı, `providerCode` varsa sağlayıcıya özgü kod (ör. 2captcha
// "ERROR_CAPTCHA_UNSOLVABLE", capsolver errorCode, nonecap "failed").
module.exports = class ChallengeProviderError extends ChallengeError {
	constructor(message, options = {}) {
		super(message, options);
		this.name = 'ChallengeProviderError';
		this.provider = options.provider ?? null;
		this.providerCode = options.providerCode ?? null;
	}
};
