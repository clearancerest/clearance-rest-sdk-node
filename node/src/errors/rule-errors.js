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

// ── Transport düzeyi (src/client.js TRANSPORT_RULES) ─────────────────────────

// Sunucu timeout'u: HTTP 200 + { error: 'timeout' } (captchas) veya
// { success: false, error: 'timeout' } (emails/numbers).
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

// nonecap-browser poll-tabanlı timeout: { status: 'timeout' } (sendRequest 'error:timeout'
// bekler, bu yüzden transport kuralı yakalamaz — burası yakalar).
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

// Üç sağlayıcının hata gövdesi tek sınıfta birleşir — gövde şekline göre sağlayıcıyı ayırt eder:
//   { errorId }                        → capsolver runtime hatası
//   { code: 'ERROR_...' }              → 2captcha
//   { status: <solved/ready dışı> }    → nonecap / nonecap-browser
class CaptchaProviderError extends ChallengeProviderError {
	constructor(body, meta) {
		let message, provider, providerCode;

		if (body && body.errorId) {
			provider = 'capsolver';
			providerCode = body.errorCode;
			message = body.errorDescription || `capsolver errorCode ${body.errorCode}`;
		} else if (body && typeof body.code === 'string' && body.code.startsWith('ERROR_')) {
			provider = '2captcha';
			providerCode = body.code;
			message = `2captcha: ${body.code}`;
		} else {
			provider = meta?.captcha_provider ?? null;
			providerCode = body?.status ?? null;
			message = `nonecap status: ${body?.status}`;
		}

		super(message, { service: 'captchas', provider, providerCode, data: body });
	}
}

// captcha yanıtı geldi ama token/solution yok (catch-all).
class CaptchaNoResultError extends ChallengeNoResultError {
	constructor(body) {
		super('captcha yanıtında token/solution yok', { service: 'captchas', data: body });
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
	HttpError,
	OperationFailedError,
	CaptchaTimeoutError,
	CaptchaProviderError,
	CaptchaNoResultError,
	WaitNoCodeError,
};
