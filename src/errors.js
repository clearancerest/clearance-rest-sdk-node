/**
 * Challenges SDK hata hiyerarşisi.
 *
 *   ChallengeError                 — soyut taban (instanceof şemsiyesi)
 *   ├─ ChallengeTimeoutError       — sunucu ya da istemci deadline'ı doldu (kod hiç gelmedi)
 *   ├─ ChallengeProviderError      — harici sağlayıcı (2captcha/capsolver/nonecap) hata döndürdü / çözemedi
 *   ├─ ChallengeNoResultError      — istek başarılı ama beklenen değer yok
 *   │                                (eşleşen e-posta/SMS bulundu ama code_regex bir kod çıkaramadı;
 *   │                                 captcha yanıtında token/solution yok)
 *   └─ ChallengeRequestError       — taşıma/HTTP/parametre hatası (ağ, 4xx/5xx, geçersiz gövde)
 *
 * Tüm alt sınıflar ChallengeError'dan türer — mevcut `instanceof ChallengeError`
 * yakalamaları çalışmaya devam eder.
 */

class ChallengeError extends Error {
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
}

class ChallengeTimeoutError extends ChallengeError {
	/**
	 * @param {string} [message]
	 * @param {object} [options]
	 * @param {number} [options.waitedMs]
	 * @param {string} [options.jobId]
	 */
	constructor(message = 'Challenge isteği zaman aşımına uğradı', options = {}) {
		super(message, { ...options, status: options.status ?? 200 });
		this.name = 'ChallengeTimeoutError';
		this.waitedMs = options.waitedMs ?? null;
		this.jobId = options.jobId ?? null;
	}
}

class ChallengeProviderError extends ChallengeError {
	/**
	 * @param {string} message - sağlayıcının kendi ham hata metni/kodu (teşhis için değerli)
	 * @param {object} [options]
	 * @param {string} [options.provider]     - 'capsolver' | '2captcha' | 'nonecap' | 'nonecap-browser'
	 * @param {string|number} [options.providerCode]
	 */
	constructor(message, options = {}) {
		super(message, options);
		this.name = 'ChallengeProviderError';
		this.provider = options.provider ?? null;
		this.providerCode = options.providerCode ?? null;
	}
}

class ChallengeNoResultError extends ChallengeError {
	constructor(message = 'Challenge yanıtında beklenen değer yok', options = {}) {
		super(message, options);
		this.name = 'ChallengeNoResultError';
	}
}

class ChallengeRequestError extends ChallengeError {
	constructor(message, options = {}) {
		super(message, options);
		this.name = 'ChallengeRequestError';
	}
}

module.exports = {
	ChallengeError,
	ChallengeTimeoutError,
	ChallengeProviderError,
	ChallengeNoResultError,
	ChallengeRequestError,
};
