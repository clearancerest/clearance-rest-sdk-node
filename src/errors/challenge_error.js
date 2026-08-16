// Bu SDK'nın fırlattığı tüm hataların ortak atası. Servisten mi (HTTP
// katmanı) yoksa sağlayıcıdan mı (capsolver/2captcha/nonecap) geldiğini
// `instanceof ServiceError` / `instanceof ProviderError` ile ayırt edin.
class ChallengeError extends Error {
	constructor( message, { name = 'ChallengeError', ...fields } = {} ) {
		super(message);
		this.name = name;
		Object.assign(this, fields);
	}
}

module.exports = ChallengeError;
