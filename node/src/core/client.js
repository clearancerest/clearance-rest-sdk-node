// `createClient` çekirdeği: servis fabrikalarını (captchas, emails, numbers, webhooks) tek bir
// `sendRequest`'e bağlar. Çalışma zamanından bağımsızdır; ortam değişkeni okumaz.

const { createSender } = require('./sender');
const captchas = require('../services/captchas');
const emails = require('../services/emails');
const numbers = require('../services/numbers');
const webhooks = require('../services/webhooks');

const DEFAULT_BASE_URL = 'https://api.clearance.rest';

// `urls` servis başına kök URL'i ezer (ör. yerel `wrangler dev`); verilmeyen `baseUrl` + servis adıdır.
function resolveUrls({ baseUrl, urls = {} }) {
	const base = (baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
	return {
		captchasUrl: urls.captchas || `${base}/captchas`,
		emailsUrl: urls.emails || `${base}/emails`,
		numbersUrl: urls.numbers || `${base}/numbers`,
		webhooksUrl: urls.webhooks || `${base}/webhooks`,
	};
}

/**
 * @param {object} options
 * @param {string} [options.apiKey]
 * @param {() => (string|null|undefined)} [options.getApiKey] - her istekte okunur; `apiKey`'e göre öncelikli
 * @param {string} [options.baseUrl='https://api.clearance.rest']
 * @param {{ captchas?: string, emails?: string, numbers?: string, webhooks?: string }} [options.urls]
 * @param {number} [options.timeout] - `X-Service-Timeout` varsayılanı (ms)
 * @param {typeof fetch} [options.fetch]
 * @param {() => (object|undefined)} [options.getObserver]
 * @param {() => Record<string, any>} [options.getLabels]
 * @param {() => Record<string, any>} [options.getBaseLabels]
 */
function createClientCore(options = {}) {
	const config = resolveUrls(options);
	const sendRequest = createSender({
		getApiKey: options.getApiKey ?? (() => options.apiKey ?? null),
		fetch: options.fetch,
		getObserver: options.getObserver,
		getLabels: options.getLabels,
		getBaseLabels: options.getBaseLabels,
		defaultTimeoutMs: options.timeout,
	});
	const context = { config, sendRequest };
	return {
		captchas: captchas.create(context),
		emails: emails.create(context),
		numbers: numbers.create(context),
		webhooks: webhooks.create(context),
	};
}

module.exports = { createClientCore, resolveUrls, DEFAULT_BASE_URL };
