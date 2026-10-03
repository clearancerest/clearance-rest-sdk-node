// SDK'nın tüm HTTP trafiği buradan geçer: `X-Service-Timeout` + `X-API-Key` başlıkları, zorunlu
// istemci tarafı deadline (AbortSignal), yanıt gövdesinin ayrıştırılması, deklaratif yanıt
// sınıflandırması (kurallar) ve yaşam döngüsü event'lerinin `observer`'a yayılması.
//
// Çalışma zamanından bağımsızdır: yalnızca `fetch`, `AbortController`, `TextEncoder` ve
// `crypto.randomUUID` kullanır (Node ≥ 20, Cloudflare Workers, tarayıcı). Node'a özgü her şey
// (ortam değişkenleri, inspector bağlantısı, AsyncLocalStorage etiketleri) dışarıdan enjekte edilir.

const { ChallengeError, ChallengeRequestError, ChallengeTimeoutError } = require('../errors');
const { ServiceTimeoutError, PreconditionFailedError, HttpError, OperationFailedError } = require('../errors/rule-errors');
const { resolveRules, newRequestId, stampBody, markReported } = require('./outcome');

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

const encoder = new TextEncoder();

// Label birleşiminin sonucunu string→string map'ine indirger (boş/null/undefined düşer).
function normalizeLabels(source) {
	const out = {};
	for (const [ key, value ] of Object.entries(source ?? {})) {
		if (value === null || value === undefined || value === '') continue;
		out[String(key)] = String(value);
	}
	return out;
}

// callerSignal + kendi deadline'ımızı tek bir signal'de birleştirir (AbortSignal.any her
// çalışma zamanında yok, elle birleştiriyoruz). "Hangisi tetikledi" ayrımını çağıran yapar.
function combinedSignal(callerSignal, timeoutMs) {
	const ac = new AbortController();
	const onAbort = () => ac.abort();
	const timer = setTimeout(() => ac.abort(new Error('deadline')), timeoutMs);
	timer?.unref?.();

	if (callerSignal) {
		if (callerSignal.aborted) ac.abort();
		else callerSignal.addEventListener('abort', onAbort, { once: true });
	}

	return {
		signal: ac.signal,
		cleanup() {
			clearTimeout(timer);
			callerSignal?.removeEventListener('abort', onAbort);
		},
	};
}

// Observer çağrılarını güvenli hale getirir: telemetri ana akışı ETKİLEMEZ (hata yutulur ama
// stderr'e yazılır), fire-and-forget (promise dönerse `.catch()` iliştirilir).
function emit(observer, name, payload) {
	const method = observer?.[`on_${name}`];
	if (typeof method !== 'function') return;
	try {
		const result = method.call(observer, payload);
		if (result && typeof result.then === 'function') {
			result.then(undefined, (err) => console.error(`[observer] on_${name} reddedildi:`, err));
		}
	} catch (err) {
		console.error(`[observer] on_${name} hata fırlattı:`, err);
	}
}

const headersToObject = (headers) => (headers && typeof headers.entries === 'function' ? Object.fromEntries(headers.entries()) : {});

/**
 * @param {object} options
 * @param {() => (string|null|undefined)} options.getApiKey - her istekte okunur
 * @param {typeof fetch} [options.fetch] - verilmezse `globalThis.fetch` (her çağrıda çözülür)
 * @param {() => (object|undefined)} [options.getObserver] - `on_request`/`on_response`/`on_body`/`on_error`/`on_settled`
 * @param {() => Record<string, any>} [options.getLabels] - bağlamdaki (ör. `with_labels`) label'lar
 * @param {() => Record<string, any>} [options.getBaseLabels] - tüm isteklere eklenen taban label'lar
 * @param {number} [options.defaultTimeoutMs]
 */
function createSender({ getApiKey, fetch: fetchImpl, getObserver, getLabels, getBaseLabels, defaultTimeoutMs = DEFAULT_TIMEOUT_MS }) {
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

		const rawBody = body ? JSON.stringify(body) : undefined;
		const observer = getObserver?.();
		const requestId = newRequestId();
		const eventLabels = normalizeLabels({ ...getBaseLabels?.(), ...getLabels?.(), service, ...labels });
		const base = { request_id: requestId, labels: eventLabels };

		// İstemci-tarafı kesin deadline: sunucunun beklemesi + ağ/kapanma payı.
		const { signal, cleanup } = combinedSignal(callerSignal, serverTimeoutMs + GRACE_MS);
		const startedAt = Date.now();
		let settled = false;
		const settle = (outcome, error) => {
			if (settled) return;
			settled = true;
			emit(observer, 'settled', { ...base, method, url, attempts: 1, outcome, duration_ms: Date.now() - startedAt, ...(error ? { error } : {}) });
		};

		try {
			emit(observer, 'request', { ...base, attempt: 1, method, url, headers: reqHeaders, body: rawBody, proxy_url: undefined });

			const doFetch = fetchImpl ?? ((...args) => globalThis.fetch(...args));
			let response;
			try {
				response = await doFetch(url, { method, headers: reqHeaders, body: rawBody, signal });
			} catch (err) {
				emit(observer, 'error', { ...base, attempt: 1, phase: 'network', error: err });
				throw err;
			}

			const responseHeaders = headersToObject(response.headers);
			emit(observer, 'response', { ...base, attempt: 1, status: response.status, headers: responseHeaders, duration_ms: Date.now() - startedAt });

			const contentType = String(response.headers?.get?.('content-type') ?? '');
			const wantsJson = contentType.includes('application/json');
			const readStartedAt = Date.now();
			let raw;
			let parsed;
			let bodyRead = false;
			try {
				raw = await response.text();
				bodyRead = true;
				parsed = wantsJson ? JSON.parse(raw) : raw;
			} catch (err) {
				// Gövde okunduysa (asıl patlayan JSON.parse) bozuk metni yine de yayınla.
				if (bodyRead) emit(observer, 'body', { ...base, attempt: 1, raw_body: raw, bytes: encoder.encode(raw).length, parse_ok: false, read_ms: Date.now() - readStartedAt });
				err.name = 'ResponseParseError';
				emit(observer, 'error', { ...base, attempt: 1, phase: 'parse', error: err });
				throw err;
			}
			emit(observer, 'body', { ...base, attempt: 1, raw_body: raw, bytes: encoder.encode(raw).length, parse_ok: true, read_ms: Date.now() - readStartedAt });

			stampBody(parsed, requestId);

			const ruleList = [ ...TRANSPORT_RULES, ...(rules ?? [ [ () => true, 'ok' ] ]) ];
			const ruleMeta = { service, ...meta, status: response.status, headers: responseHeaders, request_id: requestId };
			try {
				resolveRules(parsed, ruleList, ruleMeta);
			} catch (err) {
				// Kuraldan fırlayan domain hatası aynı isteğe `phase: 'domain'` olarak bağlanır; tüketicinin
				// ayrıca raporlaması çift kayıt üretmesin diye işaretlenir.
				markReported(err);
				emit(observer, 'error', { ...base, attempt: 1, phase: 'domain', error: err });
				throw err;
			}

			settle('ok');
			return parsed;
		} catch (err) {
			// Kaçan her hataya korelasyon id'si iliştirilir (zaten varsa dokunulmaz).
			if (err && typeof err === 'object' && err.request_id === undefined) {
				try { err.request_id = requestId; } catch { /* donmuş hata */ }
			}
			settle('error', err);

			// Kuraldan fırlamış tipli hata — olduğu gibi geçir.
			if (err instanceof ChallengeError) throw err;

			// Ağ / abort / deadline: "bizim deadline'ımız mı, çağıran mı iptal etti" ayrımı burada.
			if (callerSignal?.aborted) {
				throw new ChallengeRequestError('İstek çağıran tarafından iptal edildi', { service, data: err, requestId });
			}
			if (signal.aborted) {
				throw new ChallengeTimeoutError('İstek zaman aşımına uğradı (istemci deadline)', { service, waitedMs: Date.now() - startedAt, requestId });
			}
			throw new ChallengeRequestError(`Ağ isteği başarısız oldu: ${err.message}`, { service, data: err, requestId });
		} finally {
			cleanup();
		}
	};
}

module.exports = { createSender, TRANSPORT_RULES, DEFAULT_TIMEOUT_MS, GRACE_MS, normalizeLabels };
