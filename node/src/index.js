// Tek giriş (Node ≥ 20, Cloudflare Workers, tarayıcı): `createClient` ve ortam değişkenleriyle
// yapılandırılan servis singleton'ları (`captchas`, `emails`, `numbers`, `webhooks`). HTTP axios ile
// yapılır; tüm çalışma zamanlarında aynı mantık çalışır (bkz. core/sender.js). Ortam değişkeni
// olmayan çalışma zamanlarında (Workers'ta secret'lar istek başına binding'den gelir) istemci
// `createClient` ile istek içinde kurulur:
//
//   import { createClient } from '@clearance-rest/sdk';
//   const client = createClient({ apiKey: env.CLEARANCE_REST_API_KEY });
//   const { items } = await client.numbers.search({ status: 'ACTIVE' });
//
// `INSPECTOR_URL` set edilmişse singleton'ların istek event'leri inspector'a gönderilir. `createClient`
// için izleme `observer` (ör. `@sqaft/inspector-sdk`'dan `create_inspector(...)`) ile verilir.
const { with_labels } = require('@sqaft/inspector-sdk');
const { createClientCore } = require('./core/client');
const { verifySignature, constructEvent } = require('./core/webhook-signature');
const { resolveOutcome, stampRequestId } = require('./outcome');
const inspector = require('./inspector');
const errors = require('./errors');

const env = typeof process !== 'undefined' && process.env ? process.env : {};

// Servis kök URL'leri modül yüklenirken okunur; yerel geliştirmede (Worker'ı `wrangler dev` ile
// çalıştırıp SDK'yı ona yönlendirmek için) env ile override edilebilir.
const defaults = createClientCore({
	getApiKey: () => env.CLEARANCE_REST_API_KEY || null,
	urls: {
		captchas: env.CLEARANCE_REST_CAPTCHAS_URL,
		emails: env.CLEARANCE_REST_EMAILS_URL,
		numbers: env.CLEARANCE_REST_NUMBERS_URL,
		webhooks: env.CLEARANCE_REST_WEBHOOKS_URL,
	},
	getObserver: inspector.getObserver,
});

/**
 * Çağrı başına yapılandırılan istemci: `{ captchas, emails, numbers, webhooks }`. Ortam değişkenleri
 * (varsa) yalnızca verilmeyen alanların varsayılanıdır (`CLEARANCE_REST_API_KEY`, `CLEARANCE_REST_URL`).
 *
 * @param {object} [options]
 * @param {string} [options.apiKey]
 * @param {string} [options.baseUrl='https://api.clearance.rest']
 * @param {{ captchas?: string, emails?: string, numbers?: string, webhooks?: string }} [options.urls]
 * @param {number} [options.timeout] - `X-Service-Timeout` varsayılanı (ms)
 * @param {any} [options.adapter] - axios adapter'ı ya da adapter adları (varsayılan `['fetch', 'xhr', 'http']`)
 * @param {object} [options.observer] - `on_request` / `on_response` / `on_body` / `on_error` / `on_settled`
 *   (bir `@sqaft/inspector-sdk` `create_inspector(...)` örneği de olabilir)
 * @param {Record<string, any>} [options.labels] - tüm isteklerin event'lerine eklenen label'lar
 */
function createClient(options = {}) {
	return createClientCore({
		apiKey: options.apiKey ?? env.CLEARANCE_REST_API_KEY,
		baseUrl: options.baseUrl ?? env.CLEARANCE_REST_URL,
		urls: options.urls,
		timeout: options.timeout,
		adapter: options.adapter,
		getObserver: () => options.observer,
		labels: options.labels,
	});
}

module.exports = {
	captchas: defaults.captchas,
	emails: defaults.emails,
	numbers: defaults.numbers,
	webhooks: defaults.webhooks,
	createClient,
	// Elde kalan inspector event'lerini gönderir. Uzun ömürlü process'ler kapanışta çağırabilir;
	// INSPECTOR_URL yoksa no-op.
	flush: inspector.flush,
	// resolve-outcome mimarisi: bir yanıtı deklaratif kurallarla sınıflandırıp tipli hata fırlatır /
	// değer döndürür (bkz. src/outcome.js). Çağıran taraf kendi domain kurallarını da bununla yazabilir.
	resolveOutcome,
	stampRequestId,
	// Bir çağrı ağacına key-value label enjekte eder — o ağaç içindeki tüm SDK istekleri (captchas/
	// emails/numbers/webhooks) yaydıkları event'lere bu label'ları merge eder (bkz. README "Labels").
	// `@sqaft/inspector-sdk`'nın `with_labels` bağlamıyla aynıdır. Örn:
	//   with_labels({ account_id, mission_code }, () => captchas.resolve({ ... }))
	with_labels,
	// Ağ isteği yapmayan webhook imza yardımcıları (aynıları `webhooks.verifySignature` /
	// `webhooks.constructEvent` olarak da erişilir).
	verifyWebhookSignature: verifySignature,
	constructWebhookEvent: constructEvent,
	// Hata hiyerarşisi (hepsi ChallengeError'dan türer):
	...errors,
};
