// Motor içi `resolve_outcome` kuralları eşleşen sonucu `new Result(body, meta)` diye
// çağırır (bkz. @sqaft/reverse-client "Rule kontratı"). Mevcut hata sınıflarının imzası
// `(message, options)` olduğu için, mesajı/alanları GÖVDEDEN türeten ince alt sınıflar
// gerekiyor (visa-slots-vfs/src/errors/appointments/*.js ile aynı desen).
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

// numbers.wait: numaranın kiralama süresi doldu / serbest bırakıldı — Worker
// HTTP 409 + { code: 'NUMBER_EXPIRED' } döner (bugün yalnızca herosms provider'ı
// üretir). Bir ChallengeTimeoutError DEĞİLDİR: "hâlâ bekle, gelebilir" değil
// "bu numara artık SMS alamaz" anlamına gelir - çağıran taraf bu ikisini
// `instanceof ChallengeTimeoutError` ile ayırır, ayrıntı için `err.data.code`.
class NumberExpiredError extends ChallengeRequestError {
	constructor(body, meta) {
		super((body && body.error) || 'numara artık müsait değil (kiralama süresi doldu)', {
			service: meta?.service ?? 'numbers',
			status: meta?.status ?? 409,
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

// Üç eski kural tek sınıfta — gövde şekline göre sağlayıcıyı ayırt eder:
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
			provider = meta?.provider ?? null;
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
	NumberExpiredError,
	CaptchaTimeoutError,
	CaptchaProviderError,
	CaptchaNoResultError,
	WaitNoCodeError,
};
