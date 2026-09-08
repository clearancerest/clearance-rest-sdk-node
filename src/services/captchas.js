const config = require('../config');
const { buildUrl, sendRequest } = require('../utils');
const { resolveOutcome } = require('../outcome');
const {
	ChallengeRequestError,
	ChallengeTimeoutError,
	ChallengeProviderError,
	ChallengeNoResultError,
} = require('../errors');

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

	const data = await sendRequest(url, {
		method: 'POST',
		body,
		timeout: options.timeout,
		signal: options.signal,
		service: 'captchas',
		labels: { op: 'captchas.resolve', provider },
	});

	const resolved = resolveOutcome(data, [
		// nonecap-browser poll-tabanlı timeout: { status: 'timeout' } (sendRequest 'error:timeout' bekler)
		[ d => d && d.status === 'timeout',
			d => new ChallengeTimeoutError('captcha çözümü zaman aşımına uğradı', {
				service: 'captchas', waitedMs: d.waitedMs, jobId: d.jobId, data: d,
			}) ],
		// capsolver runtime hatası (genelde 502 olur ama 200 + errorId de mümkün)
		[ d => d && d.errorId,
			d => new ChallengeProviderError(d.errorDescription || `capsolver errorCode ${d.errorCode}`, {
				service: 'captchas', provider: 'capsolver', providerCode: d.errorCode, data: d,
			}) ],
		// 2captcha: code === "ERROR_..." (HTTP 200 — sağlayıcı bir yanıt verdi)
		[ d => d && typeof d.code === 'string' && d.code.startsWith('ERROR_'),
			d => new ChallengeProviderError(`2captcha: ${d.code}`, {
				service: 'captchas', provider: '2captcha', providerCode: d.code, data: d,
			}) ],
		// nonecap: solved/ready dışında bir terminal status (failed/cancelled/expired)
		[ d => d && typeof d.status === 'string' && !TERMINAL_OK.has(d.status),
			d => new ChallengeProviderError(`nonecap status: ${d.status}`, {
				service: 'captchas', provider, providerCode: d.status, data: d,
			}) ],
		// başarı
		[ d => solutionValue(d) != null, 'ok' ],
		// gövde geldi ama token/solution yok
		[ () => true,
			d => new ChallengeNoResultError('captcha yanıtında token/solution yok', { service: 'captchas', data: d }) ],
	], { service: 'captchas' });

	Object.defineProperty(resolved, 'value', {
		get: () => solutionValue(resolved),
		enumerable: false,
		configurable: true,
	});
	return resolved;
}

module.exports = {
	resolve,
	solutionValue,
};
