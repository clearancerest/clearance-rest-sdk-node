/**
 * Challenges SDK için temel hata sınıfı.
 */
class ChallengeError extends Error {
	/**
	 * @param {string} message - Hata mesajı
	 * @param {object} [options]
	 * @param {number} [options.status] - HTTP durum kodu
	 * @param {any} [options.data] - Sunucudan dönen ham yanıt
	 * @param {string} [options.service] - Servis adı (captchas, emails, numbers)
	 */
	constructor(message, options = {}) {
		super(message);
		this.name = 'ChallengeError';
		this.status = options.status || null;
		this.data = options.data || null;
		this.service = options.service || null;
	}
}

/**
 * İstek zaman aşımına uğradığında fırlatılan hata sınıfı.
 */
class ChallengeTimeoutError extends ChallengeError {
	/**
	 * @param {string} [message] - Hata mesajı
	 * @param {object} [options]
	 * @param {number} [options.waitedMs] - Beklenen milisaniye süresi
	 * @param {string} [options.jobId] - Varsa job ID
	 * @param {string} [options.service] - Servis adı
	 * @param {any} [options.data] - Sunucu yanıtı
	 */
	constructor(message = 'Challenge request timed out', options = {}) {
		super(message, { ...options, status: options.status || 200 });
		this.name = 'ChallengeTimeoutError';
		this.waitedMs = options.waitedMs || null;
		this.jobId = options.jobId || null;
	}
}

module.exports = {
	ChallengeError,
	ChallengeTimeoutError
};
