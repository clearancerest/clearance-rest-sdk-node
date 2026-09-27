const { getClient } = require('./client');
const { ChallengeError, ChallengeRequestError, ChallengeTimeoutError } = require('./errors');
const getProjectKey = require('./auth-config');

// Sunucuya X-Service-Timeout verilmezse uygulanan varsayılan üst sınır. SDK ASLA
// süresiz beklemez — Worker ölse ya da ağ sessizce düşse bile istemci en geç
// (serverTimeout + GRACE_MS)'te AbortError ile döner.
const DEFAULT_TIMEOUT_MS = 120_000;
const GRACE_MS = 15_000;

/**
 * URL ve query parametrelerini birleştirerek tam URL oluşturur.
 * @param {string} baseUrl
 * @param {string} path
 * @param {Record<string, any>} [params]
 * @returns {string}
 */
function buildUrl(baseUrl, path, params) {
	const cleanBase = baseUrl.replace(/\/+$/, '');
	const cleanPath = path.startsWith('/') ? path : `/${path}`;
	const url = new URL(`${cleanBase}${cleanPath}`);

	if (params) {
		for (const [key, value] of Object.entries(params)) {
			if (value !== undefined && value !== null) {
				url.searchParams.append(key, String(value));
			}
		}
	}

	return url.toString();
}

// callerSignal + kendi deadline'ımızı tek bir signal'de birleştirir (AbortSignal.any
// her Node sürümünde yok, elle birleştiriyoruz). Motora bu birleşik signal geçer;
// "hangisi tetikledi" ayrımını sendRequest'in catch'i yapar.
function combinedSignal(callerSignal, timeoutMs) {
	const ac = new AbortController();
	const onAbort = () => ac.abort();
	const timer = setTimeout(() => ac.abort(new Error('deadline')), timeoutMs);
	if (timer.unref) timer.unref();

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

/**
 * Servis isteklerini yürütür: X-Service-Timeout + X-Project-Key header'ları, zorunlu
 * istemci-tarafı deadline (AbortSignal) ve motor üzerinden inspector monitoring.
 * Yanıt sınıflandırması motorun `rules`'una devredilir (bkz. TRANSPORT_RULES + servis
 * kuralları); kuraldan fırlayan tipli hata olduğu gibi yukarı gider. Yalnızca ağ /
 * abort / deadline hataları burada normalize edilir.
 *
 * @param {string} url
 * @param {object} options
 * @param {'GET'|'POST'} [options.method='GET']
 * @param {object} [options.headers]
 * @param {any} [options.body]
 * @param {number} [options.timeout] - X-Service-Timeout (ms); verilmezse DEFAULT_TIMEOUT_MS
 * @param {AbortSignal} [options.signal] - çağıranın iptal sinyali
 * @param {string} [options.service]
 * @param {object} [options.labels] - inspector facet'leri ({ op, provider })
 * @param {Array} [options.rules] - motor `resolve_outcome` kuralları (servis kuralları)
 * @param {object} [options.meta] - kural match/constructor'ına geçen domain bağlamı
 * @returns {Promise<any>}
 */
async function sendRequest(url, options = {}) {
	const {
		method = 'GET',
		headers = {},
		body,
		timeout,
		signal: callerSignal,
		service = 'clearance-rest',
		labels = {},
		rules,
		meta,
	} = options;

	const serverTimeoutMs = Number.isFinite(Number(timeout)) && Number(timeout) > 0
		? Math.floor(Number(timeout))
		: DEFAULT_TIMEOUT_MS;

	const reqHeaders = { ...headers };
	if (body && typeof body === 'object') reqHeaders['content-type'] = 'application/json';
	reqHeaders['X-Service-Timeout'] = String(serverTimeoutMs);

	const projectKey = getProjectKey();
	if (projectKey) reqHeaders['X-Project-Key'] = projectKey;

	// İstemci-tarafı kesin deadline: sunucunun beklemesi + ağ/kapanma payı.
	const clientDeadlineMs = serverTimeoutMs + GRACE_MS;
	const { signal, cleanup } = combinedSignal(callerSignal, clientDeadlineMs);
	const startedAt = Date.now();

	try {
		const { body: data } = await getClient()({}, {}, {
			url,
			method,
			headers: reqHeaders,
			body: body ? JSON.stringify(body) : undefined,
			signal,
			// `signal` tek başına yetmiyor: motor bunu impit'e olduğu gibi iletiyor
			// (bkz. reverse-client run_request.js) ama impit'in KENDİ `timeout`'u
			// verilmezse varsayılanını (30s) kullanıyor ve bizim daha uzun deadline'ımızdan
			// ÖNCE düşüyor — sunucuya X-Service-Timeout: 120000 gönderip client'ın 30s'de
			// TimeoutError atması hep bu yüzdendi. `signal` ile aynı deadline'ı burada da
			// açıkça veriyoruz.
			timeout: clientDeadlineMs,
			parse: 'auto',
			labels: { service, ...labels },
			rules: rules ?? [ [ () => true, 'ok' ] ],
			meta: { service, ...meta },
		});
		return data;
	} catch (err) {
		// Kuraldan fırlamış tipli hata — motor zaten `phase: 'domain'` event'i yaydı,
		// `request_id` iliştirdi. Olduğu gibi geçir.
		if (err instanceof ChallengeError) throw err;

		// Ağ / abort / deadline: motor bunları network aşamasında fırlatır (policy yok →
		// rethrow). "Bizim deadline'ımız mı, çağıran mı iptal etti" ayrımı burada.
		if (callerSignal?.aborted) {
			throw new ChallengeRequestError('İstek çağıran tarafından iptal edildi', { service, data: err });
		}
		if (signal.aborted) {
			throw new ChallengeTimeoutError('İstek zaman aşımına uğradı (istemci deadline)', {
				service,
				waitedMs: Date.now() - startedAt,
			});
		}
		throw new ChallengeRequestError(`Ağ isteği başarısız oldu: ${err.message}`, { service, data: err });
	} finally {
		cleanup();
	}
}

module.exports = {
	buildUrl,
	sendRequest,
};
