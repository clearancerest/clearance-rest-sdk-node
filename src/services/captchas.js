const config = require('../config');
const { buildUrl, sendRequest } = require('../utils');
const { ChallengeRequestError } = require('../errors');
const {
	CaptchaTimeoutError,
	CaptchaProviderError,
	CaptchaNoResultError,
} = require('../errors/rule-errors');

// Sağlayıcıdan bağımsız normalize edilmiş çözüm değeri (bkz. captchas API.md yanıt şekilleri):
//   capsolver AntiTurnstile/ReCaptcha → solution.token (veya gRecaptchaResponse)
//   capsolver ImageToText            → solution.text
//   nonecap-browser                  → token (üst seviye)
//   2captcha (her tip)               → code (üst seviye; "ERROR_..." değilse)
function solutionValue(d) {
	if (!d || typeof d !== 'object') return null;
	const s = d.solution;
	if (s && (s.token != null || s.gRecaptchaResponse != null || s.text != null)) {
		return s.token ?? s.gRecaptchaResponse ?? s.text;
	}
	if (d.token != null) return d.token;
	if (typeof d.code === 'string' && !d.code.startsWith('ERROR_')) return d.code;
	return null;
}

const TERMINAL_OK = new Set(['solved', 'ready']);

// captchas.js:72/78/82'deki üç eski provider kuralının birleşik eşleştiricisi — hangi
// sağlayıcının hata döndürdüğünü CaptchaProviderError gövde şeklinden ayırt ediyor.
function isProviderError(d) {
	return d && (
		d.errorId ||
		(typeof d.code === 'string' && d.code.startsWith('ERROR_')) ||
		(typeof d.status === 'string' && !TERMINAL_OK.has(d.status))
	);
}

/**
 * Captcha çözüm isteği gönderir ve çözüm gelene kadar bekler.
 *
 * Başarılıysa ham çözüm nesnesini döndürür; üzerinde enumerable-olmayan bir `value`
 * getter'ı ile normalize edilmiş token/metne erişilir (bkz. solutionValue).
 * Başarısız her sonuçta tipli bir hata FIRLATIR:
 *   ChallengeTimeoutError   — süre doldu (sunucu/istemci deadline veya nonecap status:timeout)
 *   ChallengeProviderError  — sağlayıcı hata döndürdü / çözemedi (.provider, .providerCode)
 *   ChallengeNoResultError  — yanıt geldi ama token/solution yok
 *
 * @param {object} options
 * @param {object} options.task - sağlayıcıya iletilecek task (zorunlu)
 * @param {string} [options.provider='capsolver']
 * @param {number} [options.timeout]
 * @param {AbortSignal} [options.signal]
 * @param {Record<string, any>} [options.labels] - inspector'a taşınacak ek facet
 *   label'ları (ör. `{ account_id, mission_code }`). SDK'nın kendi `op`/`provider`
 *   label'larını EZEMEZ; `with_labels(...)` bağlamıyla da birleşir (bkz. README "Labels").
 * @returns {Promise<any>}
 */
async function resolve(options = {}) {
	if (!options.task || typeof options.task !== 'object') {
		throw new ChallengeRequestError('task alanı zorunludur ve bir nesne olmalıdır.', { service: 'captchas' });
	}

	const provider = options.provider || 'capsolver';
	const url = buildUrl(config.captchasUrl, '/resolve');
	const body = { task: options.task };
	if (options.provider) body.provider = options.provider;

	// Sınıflandırma motora devredildi (bkz. @sqaft/reverse-client "Rule kontratı"): kural
	// eşleşince motor `settled` yayılmadan ÖNCE tipli hatayı fırlatır, aynı `request_id`'ye
	// `phase: 'domain'` bir event bağlar. `provider` gövdede olmadığı için `meta` ile geçilir.
	const data = await sendRequest(url, {
		method: 'POST',
		body,
		timeout: options.timeout,
		signal: options.signal,
		service: 'captchas',
		// Çağıranın label'ları önce; `op`/`provider` en sonda — SDK bunları koruyor.
		labels: { ...options.labels, op: 'captchas.resolve', provider },
		meta: { provider },
		rules: [
			[ d => d && d.status === 'timeout', CaptchaTimeoutError ],
			[ isProviderError, CaptchaProviderError ],
			[ d => solutionValue(d) != null, 'ok' ],
			[ () => true, CaptchaNoResultError ],
		],
	});

	Object.defineProperty(data, 'value', {
		get: () => solutionValue(data),
		enumerable: false,
		configurable: true,
	});
	return data;
}

module.exports = {
	resolve,
	solutionValue,
};
