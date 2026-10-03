const ChallengeRequestError = require('./challenge-request-error');

// Koşullu güncelleme reddedildi (HTTP 412): `If-Match` ile gönderilen sürüm kaynağın güncel
// sürümüyle eşleşmiyor — kaynak başka bir yerden değiştirilmiş. `currentVersion` güncel sürümdür;
// kaynağı yeniden okuyup (`get`) işlemi tekrar deneyin. `ChallengeRequestError`'ın alt sınıfıdır,
// yani mevcut `instanceof ChallengeRequestError` yakalamaları bunu da kapsar.
module.exports = class ChallengePreconditionError extends ChallengeRequestError {
	constructor(message, options = {}) {
		super(message, { ...options, status: options.status ?? 412 });
		this.name = 'ChallengePreconditionError';
		this.currentVersion = options.currentVersion ?? null;
	}
};
