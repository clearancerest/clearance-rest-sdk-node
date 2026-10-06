// SDK'nın tüm HTTP trafiği buradan geçer: `X-Service-Timeout` + `X-API-Key` başlıkları, zorunlu
// istemci tarafı deadline, yanıt gövdesinin ayrıştırılması, deklaratif yanıt sınıflandırması
// (kurallar) ve yaşam döngüsü event'lerinin `observer`'a yayılması.
//
// Tek mantık her çalışma zamanında çalışır (Node ≥ 20, Cloudflare Workers, tarayıcı): HTTP axios ile
// yapılır (varsayılan adapter sırası `fetch` → `xhr` → `http`) ve event'ler `@sqaft/inspector-sdk`'nın
// axios adapter'ıyla üretilir. Ortam değişkeni ve Node modülü kullanılmaz; bunlar dışarıdan enjekte edilir.

const axios = require('axios');
const instrumentAxios = require('@sqaft/inspector-sdk/axios');
const { ChallengeError, ChallengeRequestError, ChallengeTimeoutError } = require('../errors');
const { ServiceTimeoutError, PreconditionFailedError, HttpError, OperationFailedError } = require('../errors/rule-errors');
const { resolveRules, stampBody, markReported } = require('./outcome');

// Sunucuya X-Service-Timeout verilmezse uygulanan varsayılan üst sınır. SDK ASLA süresiz
// beklemez — Worker ölse ya da ağ sessizce düşse bile istemci en geç (serverTimeout + GRACE_MS)'te
// iptal eder.
const DEFAULT_TIMEOUT_MS = 120_000;
const GRACE_MS = 15_000;

// Her çağrının kendi `rules`'unun BAŞINA eklenir. Transport düzeyi sınıflandırma — HTTP status'e
// ihtiyaç var, `meta.status` veriyor. Terminal 'ok' / catch-all'ı servis kuralları verir, bu
// yüzden burada catch-all YOK.
const TRANSPORT_RULES = [
	[ (b) => b && typeof b === 'object' && b.error === 'timeout', ServiceTimeoutError ],
	[ (b, m) => m.status === 412, PreconditionFailedError ],
	[ (b, m) => m.status != null && (m.status < 200 || m.status >= 300), HttpError ],
	[ (b) => b && typeof b === 'object' && b.success === false, OperationFailedError ],
];

const EVENTS = [ 'request', 'response', 'body', 'retry', 'error', 'settled' ];
const TIMEOUT_CODES = new Set([ 'ECONNABORTED', 'ETIMEDOUT' ]);

// Label birleşiminin sonucunu string→string map'ine indirger (boş/null/undefined düşer).
function normalizeLabels(source) {
	const out = {};
	for (const [ key, value ] of Object.entries(source ?? {})) {
		if (value === null || value === undefined || value === '') continue;
		out[String(key)] = String(value);
	}
	return out;
}

const headerOf = (headers, name) => (typeof headers?.get === 'function' ? headers.get(name) : headers?.[name]);
const headersToObject = (headers) => (typeof headers?.toJSON === 'function' ? headers.toJSON() : { ...headers });

/**
 * @param {object} options
 * @param {() => (string|null|undefined)} options.getApiKey - her istekte okunur
 * @param {any} [options.adapter] - axios adapter'ı ya da adapter adları; verilmezse `['fetch', 'xhr', 'http']`
 * @param {() => (object|undefined)} [options.getObserver] - `on_request`/`on_response`/`on_body`/`on_error`/`on_settled`
 * @param {Record<string, any>} [options.labels] - tüm isteklere eklenen taban label'lar
 * @param {number} [options.defaultTimeoutMs]
 */
function createSender({ getApiKey, adapter, getObserver, labels: baseLabels, defaultTimeoutMs = DEFAULT_TIMEOUT_MS }) {
	// Observer her olayda güncel değeri çözer (ör. ortam değişkenine bağlı inspector sonradan kurulabilir).
	const observer = Object.fromEntries(EVENTS.map((name) => [
		`on_${name}`,
		(payload) => getObserver?.()?.[`on_${name}`]?.(payload),
	]));

	const http = axios.create({
		adapter: adapter ?? [ 'fetch', 'xhr', 'http' ],
		// Ham gövdeyi biz ayrıştırırız; 2xx dışı yanıtlar da kurallara gider.
		responseType: 'text',
		transformResponse: [ (data) => data ],
		validateStatus: () => true,
	});
	// Yanıtın sınıflandırılması (HTTP hataları dahil) kurallara aittir: 4xx/5xx burada `settled(ok)`
	// kapanır, kural hata fırlatırsa `error` (phase: domain) olarak bildirilir.
	instrumentAxios(http, observer, { labels: normalizeLabels(baseLabels), status_as_error: false });

	/**
	 * Servis isteğini yürütür; yanıt kurallarla sınıflandırılır, kuraldan fırlayan tipli hata
	 * olduğu gibi yukarı gider. Yalnızca ağ / abort / deadline hataları burada normalize edilir.
	 *
	 * @param {string} url
	 * @param {object} options
	 * @param {'GET'|'POST'|'PATCH'|'PUT'|'DELETE'} [options.method='GET']
	 * @param {object} [options.headers]
	 * @param {any} [options.body]
	 * @param {number} [options.timeout] - X-Service-Timeout (ms)
	 * @param {AbortSignal} [options.signal] - çağıranın iptal sinyali
	 * @param {string} [options.service]
	 * @param {object} [options.labels] - inspector facet'leri ({ op, provider })
	 * @param {Array} [options.rules] - servis kuralları
	 * @param {object} [options.meta] - kural match/constructor'ına geçen domain bağlamı
	 * @returns {Promise<any>}
	 */
	return async function sendRequest(url, options = {}) {
		const { method = 'GET', headers = {}, body, timeout, signal: callerSignal, service = 'clearance-rest', labels = {}, rules, meta } = options;

		const serverTimeoutMs = Number.isFinite(Number(timeout)) && Number(timeout) > 0 ? Math.floor(Number(timeout)) : defaultTimeoutMs;

		const reqHeaders = { ...headers };
		if (body && typeof body === 'object') reqHeaders['content-type'] = 'application/json';
		reqHeaders['X-Service-Timeout'] = String(serverTimeoutMs);

		const apiKey = getApiKey();
		if (apiKey) reqHeaders['X-API-Key'] = apiKey;

		const startedAt = Date.now();
		let requestId;

		try {
			let response;
			try {
				// İstemci-tarafı kesin deadline: sunucunun beklemesi + ağ/kapanma payı.
				response = await http.request({
					url,
					method,
					headers: reqHeaders,
					data: body || undefined,
					timeout: serverTimeoutMs + GRACE_MS,
					signal: callerSignal,
					inspector_labels: normalizeLabels({ service, ...labels }),
				});
			} catch (err) {
				requestId = err?.config?.inspector_request_id;
				throw err;
			}

			const config = response.config;
			requestId = config.inspector_request_id;
			const eventBase = { request_id: requestId, labels: config.inspector_labels, attempt: 1 };

			const responseHeaders = headersToObject(response.headers);
			const wantsJson = String(headerOf(response.headers, 'content-type') ?? '').includes('application/json');
			const raw = typeof response.data === 'string' ? response.data : (response.data == null ? '' : String(response.data));

			let parsed;
			try {
				parsed = wantsJson ? JSON.parse(raw) : raw;
			} catch (err) {
				err.name = 'ResponseParseError';
				observer.on_error({ ...eventBase, phase: 'parse', error: err });
				throw err;
			}

			stampBody(parsed, requestId);

			const ruleList = [ ...TRANSPORT_RULES, ...(rules ?? [ [ () => true, 'ok' ] ]) ];
			const ruleMeta = { service, ...meta, status: response.status, headers: responseHeaders, request_id: requestId };
			try {
				resolveRules(parsed, ruleList, ruleMeta);
			} catch (err) {
				// Kuraldan fırlayan domain hatası aynı isteğe `phase: 'domain'` olarak bağlanır; tüketicinin
				// ayrıca raporlaması çift kayıt üretmesin diye işaretlenir.
				markReported(err);
				observer.on_error({ ...eventBase, phase: 'domain', error: err });
				throw err;
			}

			return parsed;
		} catch (err) {
			// Kaçan her hataya korelasyon id'si iliştirilir (zaten varsa dokunulmaz).
			if (err && typeof err === 'object' && err.request_id === undefined && requestId) {
				try { err.request_id = requestId; } catch { /* donmuş hata */ }
			}

			// Kuraldan fırlamış tipli hata — olduğu gibi geçir.
			if (err instanceof ChallengeError) throw err;

			// Ağ / abort / deadline: "bizim deadline'ımız mı, çağıran mı iptal etti" ayrımı burada.
			if (callerSignal?.aborted || axios.isCancel(err)) {
				throw new ChallengeRequestError('The request was cancelled by the caller', { service, data: err, requestId });
			}
			if (TIMEOUT_CODES.has(err?.code)) {
				throw new ChallengeTimeoutError('The request timed out (client deadline)', { service, waitedMs: Date.now() - startedAt, requestId });
			}
			throw new ChallengeRequestError(`The network request failed: ${err.message}`, { service, data: err, requestId });
		}
	};
}

module.exports = { createSender, TRANSPORT_RULES, DEFAULT_TIMEOUT_MS, GRACE_MS, normalizeLabels };
