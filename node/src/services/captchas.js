const { buildUrl } = require('../core/url');
const { ChallengeRequestError } = require('../errors');
const {
	CaptchaTimeoutError,
	CaptchaProviderError,
	CaptchaNoResultError,
} = require('../errors/rule-errors');

// Servis fabrikası: `config` (servis kök URL'leri) ve `sendRequest` (bkz. src/core/sender.js)
// bağlamdan gelir; böylece aynı kod hem ortam değişkeniyle yapılandırılan modül singleton'ını
// hem de çağrı başına yapılandırılan `createClient` örneklerini üretir.
function create({ config, sendRequest }) {

	// `resolve` seçenekleri arasında istek gövdesine GİTMEYEN kontrol alanları; geri kalan her
	// alan captcha contract alanıdır ve camelCase → snake_case çevrilerek gönderilir
	// (`websiteUrl` → `website_url`).
	const CONTROL_OPTIONS = new Set([ 'captchaType', 'captchaProvider', 'timeout', 'signal', 'labels' ]);

	const toSnakeCase = (key) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

	// Normalize çözüm değeri: token üreten tiplerde `solution.token`, görsel tanımada `solution.text`;
	// yapısal çözümlerde (geetest, cookies, coordinates) null — `data.solution`'ı doğrudan oku.
	function solutionValue(d) {
		const s = d?.solution;
		return s?.token ?? s?.text ?? null;
	}

	/**
	 * Captcha çözüm isteği gönderir ve çözüm gelene kadar bekler.
	 *
	 * Yanıt sağlayıcıdan bağımsızdır: `{ jobId, waitedMs, captcha_type, captcha_provider, status,
	 * solution }`. Başarılıysa bu nesneyi döndürür; üzerinde enumerable-olmayan bir `value` getter'ı
	 * `solution.token ?? solution.text` değerini verir. Başarısız her sonuçta tipli bir hata FIRLATIR:
	 *   ChallengeTimeoutError   — süre doldu (sunucu/istemci deadline veya `status: 'timeout'`)
	 *   ChallengeProviderError  — sağlayıcı hata döndürdü / çözemedi (.provider, .providerCode = `error.code`)
	 *   ChallengeNoResultError  — yanıt geldi ama `solution` yok
	 *   ChallengeRequestError   — geçersiz istek (HTTP 4xx: eksik/tanımsız alan, desteklenmeyen tip/sağlayıcı)
	 *
	 * @param {object} options
	 * @param {string} options.captchaType - `recaptcha_v2`, `turnstile`, `hcaptcha`, `image_to_text`, ... (zorunlu)
	 * @param {string} [options.captchaProvider] - verilmezse projenin o tip için seçimi, o da yoksa global varsayılan, o da uygulanamıyorsa otomatik seçim
	 * @param {number} [options.timeout]
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels] - inspector'a taşınacak ek facet
	 *   label'ları (ör. `{ account_id, mission_code }`). SDK'nın kendi `op`/`captcha_type`/`captcha_provider`
	 *   label'larını EZEMEZ; `with_labels(...)` bağlamıyla da birleşir (bkz. README "Labels").
	 * @param {*} [options.websiteUrl] - tipe özel contract alanları camelCase verilir
	 *   (`websiteUrl`, `websiteKey`, `proxy`, `userAgent`, `image`, `minScore`, ...); bkz. captchas API.md.
	 * @returns {Promise<any>}
	 */
	async function resolve(options = {}) {
		if (typeof options.captchaType !== 'string' || !options.captchaType) {
			throw new ChallengeRequestError('captchaType alanı zorunludur ve bir string olmalıdır.', { service: 'captchas' });
		}

		const url = buildUrl(config.captchasUrl, '/resolve');
		const body = { captcha_type: options.captchaType };
		if (options.captchaProvider) body.captcha_provider = options.captchaProvider;
		for (const [key, value] of Object.entries(options)) {
			if (!CONTROL_OPTIONS.has(key) && value !== undefined) body[toSnakeCase(key)] = value;
		}

		// Sınıflandırma motora devredildi (bkz. @sqaft/reverse-client "Rule kontratı"): kural
		// eşleşince motor `settled` yayılmadan ÖNCE tipli hatayı fırlatır, aynı `request_id`'ye
		// `phase: 'domain'` bir event bağlar. `captcha_type`/`captcha_provider` gövdede olduğu
		// için `meta` ile de geçilir.
		const data = await sendRequest(url, {
			method: 'POST',
			body,
			timeout: options.timeout,
			signal: options.signal,
			service: 'captchas',
			// Çağıranın label'ları önce; `op`/`captcha_type`/`captcha_provider` en sonda — SDK bunları koruyor.
			labels: {
				...options.labels,
				op: 'captchas.resolve',
				captcha_type: options.captchaType,
				...(options.captchaProvider ? { captcha_provider: options.captchaProvider } : {}),
			},
			meta: { captcha_type: options.captchaType, captcha_provider: options.captchaProvider ?? null },
			rules: [
				[ d => d && d.status === 'timeout', CaptchaTimeoutError ],
				[ d => d && d.status === 'failed', CaptchaProviderError ],
				[ d => d && d.status === 'solved' && d.solution, 'ok' ],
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

	return {
		resolve,
		solutionValue,
	};
}

module.exports = { create };
