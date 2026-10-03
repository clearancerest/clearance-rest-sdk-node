// Motor içi `resolve_outcome` kuralları eşleşen sonucu `new Result(body, meta)` diye
// çağırır (bkz. @sqaft/reverse-client "Rule kontratı"). Mevcut hata sınıflarının imzası
// `(message, options)` olduğu için, mesajı/alanları GÖVDEDEN türeten ince alt sınıflar
// gerekiyor (tüketici tarafındaki benzer hata sınıflarıyla aynı desen).
//
// Bu sınıflar DIŞARI EXPORT EDİLMEZ: `instanceof ChallengeTimeoutError` vb. üst sınıflar
// üzerinden zaten çalışır, `.name` üst sınıfın constructor'ından gelir. Çağıran taraf
// (ve testler) yalnızca üst tipleri görür.
const ChallengeError = require('./challenge-error');
const ChallengeTimeoutError = require('./challenge-timeout-error');
const ChallengeProviderError = require('./challenge-provider-error');
const ChallengeNoResultError = require('./challenge-no-result-error');
const ChallengeRequestError = require('./challenge-request-error');
const ChallengePreconditionError = require('./challenge-precondition-error');

// ── Transport düzeyi (src/core/sender.js TRANSPORT_RULES) ────────────────────

// Sunucu timeout'u: HTTP 200 + { success: false, error: 'timeout' } (emails/numbers).
class ServiceTimeoutError extends ChallengeTimeoutError {
	constructor(body, meta) {
		super('İstek zaman aşımına uğradı (servis timeout)', {
			service: meta?.service,
			status: meta?.status ?? 200,
			data: body,
			waitedMs: body?.waitedMs,
			jobId: body?.jobId,
		});
	}
}

// HTTP 412: `If-Match` sürümü güncel sürümle eşleşmiyor; gövdedeki `current_version` taşınır.
class PreconditionFailedError extends ChallengePreconditionError {
	constructor(body, meta) {
		super((body && typeof body === 'object' && body.error) || 'sürüm uyuşmuyor', {
			service: meta?.service,
			status: 412,
			data: body,
			currentVersion: body?.current_version ?? null,
		});
	}
}

// HTTP 4xx/5xx.
class HttpError extends ChallengeRequestError {
	constructor(body, meta) {
		const message =
			(body && typeof body === 'object' && body.error) ||
			(typeof body === 'string' && body) ||
			`HTTP Hatası: ${meta?.status}`;
		super(message, { service: meta?.service, status: meta?.status, data: body });
	}
}

// HTTP 2xx ama { success: false }.
class OperationFailedError extends ChallengeRequestError {
	constructor(body, meta) {
		super((body && body.error) || 'İşlem başarısız oldu', {
			service: meta?.service,
			status: meta?.status,
			data: body,
		});
	}
}

// ── captchas.resolve kuralları ──────────────────────────────────────────────

// Normalize captcha yanıtı `status: 'timeout'` (sunucu X-Service-Timeout süresi doldu
// ya da sağlayıcı kendi zaman aşımını bildirdi).
class CaptchaTimeoutError extends ChallengeTimeoutError {
	constructor(body) {
		super('captcha çözümü zaman aşımına uğradı', {
			service: 'captchas',
			data: body,
			waitedMs: body?.waitedMs,
			jobId: body?.jobId,
		});
	}
}

// Normalize captcha yanıtı `status: 'failed'`: `error.code` sağlayıcının kendi hata kodudur
// (`ERROR_CAPTCHA_UNSOLVABLE`, `proxy_error`, ...), `captcha_provider` hangi sağlayıcının
// çözemediğini söyler.
class CaptchaProviderError extends ChallengeProviderError {
	constructor(body) {
		const code = body?.error?.code ?? null;
		super(body?.error?.message || `${body?.captcha_provider ?? 'captcha sağlayıcısı'} çözümü tamamlayamadı`, {
			service: 'captchas',
			provider: body?.captcha_provider ?? null,
			providerCode: code,
			data: body,
		});
	}
}

// captcha yanıtı geldi ama `status: 'solved'` + `solution` yok (catch-all).
class CaptchaNoResultError extends ChallengeNoResultError {
	constructor(body) {
		super('captcha yanıtında solution yok', { service: 'captchas', data: body });
	}
}

// ── emails.wait / numbers.wait kuralı ───────────────────────────────────────

// Eşleşen e-posta/SMS bulundu ama code_regex bir kod çıkaramadı (requireCode:true iken).
class WaitNoCodeError extends ChallengeNoResultError {
	constructor(body, meta) {
		const kind = meta?.service === 'numbers' ? 'SMS' : 'e-posta';
		super(`eşleşen ${kind} bulundu ama code_regex bir kod çıkaramadı`, {
			service: meta?.service,
			data: body,
		});
	}
}

module.exports = {
	ServiceTimeoutError,
	PreconditionFailedError,
	HttpError,
	OperationFailedError,
	CaptchaTimeoutError,
	CaptchaProviderError,
	CaptchaNoResultError,
	WaitNoCodeError,
};
