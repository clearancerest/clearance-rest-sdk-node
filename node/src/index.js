// Node girişi (`require('@clearance-rest/sdk')`): ortam değişkenleriyle yapılandırılan servis
// singleton'ları (`captchas`, `emails`, `numbers`, `webhooks`) ve çağrı başına yapılandırılan
// `createClient`. HTTP `fetch` ile yapılır (Node ≥ 20); `INSPECTOR_URL` set edilmişse istek event'leri
// inspector'a gönderilir. Cloudflare Workers ve tarayıcı için `package.json` `exports` koşulları
// `src/fetch.js`'e (ortam değişkeni ve Node modülü kullanmayan giriş) yönlendirir.
const { createClientCore } = require('./core/client');
const { verifySignature, constructEvent } = require('./core/webhook-signature');
const { resolveOutcome, stampRequestId } = require('./outcome');
const labels = require('./node/labels');
const inspector = require('./node/inspector');
const errors = require('./errors');

// Servis kök URL'leri modül yüklenirken okunur; yerel geliştirmede (Worker'ı `wrangler dev` ile
// çalıştırıp SDK'yı ona yönlendirmek için) env ile override edilebilir.
const defaults = createClientCore({
	getApiKey: () => process.env.CLEARANCE_REST_API_KEY || null,
	urls: {
		captchas: process.env.CLEARANCE_REST_CAPTCHAS_URL,
		emails: process.env.CLEARANCE_REST_EMAILS_URL,
		numbers: process.env.CLEARANCE_REST_NUMBERS_URL,
		webhooks: process.env.CLEARANCE_REST_WEBHOOKS_URL,
	},
	getObserver: inspector.getObserver,
	getLabels: labels.current_labels,
	getBaseLabels: inspector.getBaseLabels,
});

/**
 * Çağrı başına yapılandırılan istemci: `{ captchas, emails, numbers, webhooks }`. Ortam değişkenleri
 * yalnızca verilmeyen alanların varsayılanıdır (`CLEARANCE_REST_API_KEY`, `CLEARANCE_REST_URL`).
 *
 * @param {object} [options]
 * @param {string} [options.apiKey]
 * @param {string} [options.baseUrl]
 * @param {{ captchas?: string, emails?: string, numbers?: string, webhooks?: string }} [options.urls]
 * @param {number} [options.timeout] - `X-Service-Timeout` varsayılanı (ms)
 * @param {typeof fetch} [options.fetch]
 * @param {object} [options.observer] - `on_request` / `on_response` / `on_body` / `on_error` / `on_settled`
 * @param {Record<string, any>} [options.labels] - tüm isteklerin event'lerine eklenen label'lar
 */
function createClient(options = {}) {
	return createClientCore({
		apiKey: options.apiKey ?? process.env.CLEARANCE_REST_API_KEY,
		baseUrl: options.baseUrl ?? process.env.CLEARANCE_REST_URL,
		urls: options.urls,
		timeout: options.timeout,
		fetch: options.fetch,
		getObserver: () => options.observer,
		getLabels: () => ({ ...labels.current_labels(), ...options.labels }),
	});
}

module.exports = {
	captchas: defaults.captchas,
	emails: defaults.emails,
	numbers: defaults.numbers,
	webhooks: defaults.webhooks,
	createClient,
	// Elde kalan inspector monitoring event'lerini gönderir. Uzun ömürlü process'ler kapanışta
	// çağırabilir; INSPECTOR_URL yoksa no-op.
	flush: inspector.flush,
	// resolve-outcome mimarisi: bir yanıtı deklaratif kurallarla sınıflandırıp tipli hata fırlatır /
	// değer döndürür (bkz. src/outcome.js). Çağıran taraf kendi domain kurallarını da bununla yazabilir.
	resolveOutcome,
	stampRequestId,
	// Bir çağrı ağacına key-value label enjekte eder — o ağaç içindeki tüm SDK istekleri (captchas/
	// emails/numbers/webhooks) yaydıkları event'lere bu label'ları merge eder (bkz. README "Labels").
	// `@sqaft/reverse-client` kuruluysa onun `with_labels` bağlamıyla aynıdır. Örn:
	//   with_labels({ account_id, mission_code }, () => captchas.resolve({ ... }))
	with_labels: labels.with_labels,
	// Ağ isteği yapmayan webhook imza yardımcıları (aynıları `webhooks.verifySignature` /
	// `webhooks.constructEvent` olarak da erişilir).
	verifyWebhookSignature: verifySignature,
	constructWebhookEvent: constructEvent,
	// Hata hiyerarşisi (hepsi ChallengeError'dan türer):
	...errors,
};
