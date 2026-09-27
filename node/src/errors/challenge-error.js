// Challenges SDK hata hiyerarşisinin soyut tabanı. resolve/wait çağrılarının
// fırlattığı her hata bundan türer — çağıran taraf `instanceof ChallengeError`
// ile hepsini tek şemsiye altında yakalayabilir.
module.exports = class ChallengeError extends Error {
	/**
	 * @param {string} message
	 * @param {object} [options]
	 * @param {number} [options.status]     - HTTP durum kodu (varsa)
	 * @param {any}    [options.data]       - servisten dönen ham yanıt gövdesi
	 * @param {string} [options.service]    - 'captchas' | 'emails' | 'numbers'
	 * @param {string} [options.requestId]  - @sqaft/reverse-client korelasyon damgası (varsa)
	 */
	constructor(message, options = {}) {
		super(message);
		this.name = 'ChallengeError';
		this.status = options.status ?? null;
		this.data = options.data ?? null;
		this.service = options.service ?? null;
		if (options.requestId) this.request_id = options.requestId;
	}
};
