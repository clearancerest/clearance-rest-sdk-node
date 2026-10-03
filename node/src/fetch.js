// Çalışma zamanından bağımsız giriş (Cloudflare Workers, tarayıcı, `fetch` olan her ortam):
// ortam değişkeni, Node modülü ve modül düzeyi durum kullanmaz. Her şey `createClient` ile verilir —
// Workers'ta secret'lar istek başına binding'den geldiği için istemci de istek içinde kurulur:
//
//   import { createClient } from '@clearance-rest/sdk';   // workerd / browser koşulu bu dosyaya gelir
//   const client = createClient({ apiKey: env.CLEARANCE_REST_API_KEY });
//   const { items } = await client.numbers.search({ status: 'ACTIVE' });
//
// Node'da da `require('@clearance-rest/sdk/fetch')` ile doğrudan kullanılabilir.
// Çağrı ağacı label'ları (`with_labels`) ve `INSPECTOR_URL` bağlantısı Node girişine özgüdür; burada
// etiketler `createClient({ labels })`, izleme `createClient({ observer })` ile verilir.
const { createClientCore } = require('./core/client');
const { verifySignature, constructEvent } = require('./core/webhook-signature');
const { resolveOutcome, stampRequestId } = require('./outcome');
const errors = require('./errors');

/**
 * @param {object} [options]
 * @param {string} [options.apiKey]
 * @param {string} [options.baseUrl='https://api.clearance.rest']
 * @param {{ captchas?: string, emails?: string, numbers?: string, webhooks?: string }} [options.urls]
 * @param {number} [options.timeout] - `X-Service-Timeout` varsayılanı (ms)
 * @param {typeof fetch} [options.fetch] - verilmezse `globalThis.fetch`
 * @param {object} [options.observer] - `on_request` / `on_response` / `on_body` / `on_error` / `on_settled`
 * @param {Record<string, any>} [options.labels] - tüm isteklerin event'lerine eklenen label'lar
 */
function createClient(options = {}) {
	return createClientCore({
		apiKey: options.apiKey,
		baseUrl: options.baseUrl,
		urls: options.urls,
		timeout: options.timeout,
		fetch: options.fetch,
		getObserver: () => options.observer,
		getBaseLabels: () => options.labels,
	});
}

module.exports = {
	createClient,
	resolveOutcome,
	stampRequestId,
	verifyWebhookSignature: verifySignature,
	constructWebhookEvent: constructEvent,
	...errors,
};
