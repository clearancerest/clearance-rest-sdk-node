const { randomUUID } = require('crypto');
const { ChallengeTimeoutError, ChallengeRequestError } = require('./errors');
const getProjectKey = require('./auth-config');
const getMonitoring = require('./monitoring');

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

// Process başına tek monitoring observer (INSPECTOR_URL yoksa null).
let _monitoring;
function monitoring() {
	if (_monitoring === undefined) _monitoring = getMonitoring();
	return _monitoring;
}

// Elde kalan monitoring event'lerini gönderir. Uzun ömürlü process'ler dispose'da
// çağırabilir; çağrılmazsa da transport unref'li timer + circuit breaker ile kendi
// başına akıtır.
async function flush() {
	try {
		await monitoring()?.flush();
	} catch {
		// yok say
	}
}

const SENSITIVE_HEADERS = new Set(['x-project-key', 'authorization', 'cookie']);
function redactHeaders(headers) {
	const out = {};
	for (const [k, v] of Object.entries(headers)) {
		out[k] = SENSITIVE_HEADERS.has(k.toLowerCase()) ? '[REDACTED]' : v;
	}
	return out;
}

function emit(method, payload) {
	const obs = monitoring();
	if (!obs || typeof obs[method] !== 'function') return;
	try {
		obs[method](payload);
	} catch {
		// monitoring asla ana akışı etkilemez
	}
}

// callerSignal + kendi deadline'ımızı tek bir signal'de birleştirir (AbortSignal.any
// her Node sürümünde yok, elle birleştiriyoruz).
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
 * istemci-tarafı deadline (AbortSignal) ve inspector monitoring. Hataları normalize eder.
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
 * @returns {Promise<any>}
 */
async function sendRequest(url, options = {}) {
	const {
		method = 'GET',
		headers = {},
		body,
		timeout,
		signal: callerSignal,
		service = 'challenges',
		labels = {},
	} = options;

	const serverTimeoutMs = Number.isFinite(Number(timeout)) && Number(timeout) > 0
		? Math.floor(Number(timeout))
		: DEFAULT_TIMEOUT_MS;

	const reqHeaders = { ...headers };
	if (body && typeof body === 'object') reqHeaders['content-type'] = 'application/json';
	reqHeaders['X-Service-Timeout'] = String(serverTimeoutMs);

	const projectKey = getProjectKey();
	if (projectKey) reqHeaders['X-Project-Key'] = projectKey;

	const bodyStr = body ? JSON.stringify(body) : undefined;
	const requestId = randomUUID();
	const startedAt = Date.now();
	const evtBase = { request_id: requestId, labels: { service, ...labels } };

	emit('on_request', {
		...evtBase,
		attempt: 1,
		method,
		url,
		headers: redactHeaders(reqHeaders),
		body: bodyStr,
	});

	// İstemci-tarafı kesin deadline: sunucunun beklemesi + ağ/kapanma payı.
	const { signal, cleanup } = combinedSignal(callerSignal, serverTimeoutMs + GRACE_MS);

	let response;
	try {
		try {
			response = await fetch(url, { method, headers: reqHeaders, body: bodyStr, signal });
		} catch (err) {
			cleanup();
			// Bizim deadline'ımız mı, çağıran mı iptal etti?
			if (err.name === 'AbortError' || signal.aborted) {
				if (callerSignal?.aborted) {
					emit('on_error', { ...evtBase, attempt: 1, phase: 'network', error: err });
					emit('on_settled', { ...evtBase, method, url, attempts: 1, outcome: 'error', duration_ms: Date.now() - startedAt, error: err });
					throw new ChallengeRequestError('İstek çağıran tarafından iptal edildi', { service, data: err });
				}
				const timeoutErr = new ChallengeTimeoutError('İstek zaman aşımına uğradı (istemci deadline)', {
					service,
					waitedMs: Date.now() - startedAt,
				});
				emit('on_error', { ...evtBase, attempt: 1, phase: 'network', error: timeoutErr });
				emit('on_settled', { ...evtBase, method, url, attempts: 1, outcome: 'error', duration_ms: Date.now() - startedAt, error: timeoutErr });
				throw timeoutErr;
			}
			const netErr = new ChallengeRequestError(`Ağ isteği başarısız oldu: ${err.message}`, { service, data: err });
			emit('on_error', { ...evtBase, attempt: 1, phase: 'network', error: netErr });
			emit('on_settled', { ...evtBase, method, url, attempts: 1, outcome: 'error', duration_ms: Date.now() - startedAt, error: netErr });
			throw netErr;
		}
		cleanup();

		emit('on_response', {
			...evtBase,
			attempt: 1,
			status: response.status,
			headers: Object.fromEntries(response.headers.entries()),
			duration_ms: Date.now() - startedAt,
		});

		const contentType = response.headers.get('content-type') || '';
		const rawBody = await response.text();
		let data;
		let parseOk = true;
		if (contentType.includes('application/json')) {
			try {
				data = JSON.parse(rawBody);
			} catch {
				data = null;
				parseOk = false;
			}
		} else {
			data = rawBody;
		}

		emit('on_body', { ...evtBase, attempt: 1, raw_body: rawBody, bytes: Buffer.byteLength(rawBody), parse_ok: parseOk });

		// Sunucu timeout'u: 200 + { error: 'timeout' } (captchas) veya
		// { success: false, error: 'timeout' } (emails/numbers).
		if (data && typeof data === 'object' && data.error === 'timeout') {
			const err = new ChallengeTimeoutError('İstek zaman aşımına uğradı (servis timeout)', {
				service,
				status: response.status,
				data,
				waitedMs: data.waitedMs,
				jobId: data.jobId,
			});
			emit('on_settled', { ...evtBase, method, url, attempts: 1, outcome: 'error', duration_ms: Date.now() - startedAt, error: err });
			throw err;
		}

		if (!response.ok) {
			const errorMsg =
				(data && typeof data === 'object' && data.error) ||
				(typeof data === 'string' && data) ||
				`HTTP Hatası: ${response.status} ${response.statusText}`;
			const err = new ChallengeRequestError(errorMsg, { status: response.status, service, data });
			emit('on_settled', { ...evtBase, method, url, attempts: 1, outcome: 'error', duration_ms: Date.now() - startedAt, error: err });
			throw err;
		}

		if (data && typeof data === 'object' && data.success === false) {
			const err = new ChallengeRequestError(data.error || 'İşlem başarısız oldu', { status: response.status, service, data });
			emit('on_settled', { ...evtBase, method, url, attempts: 1, outcome: 'error', duration_ms: Date.now() - startedAt, error: err });
			throw err;
		}

		emit('on_settled', { ...evtBase, method, url, attempts: 1, outcome: 'ok', duration_ms: Date.now() - startedAt });
		return data;
	} finally {
		cleanup();
	}
}

module.exports = {
	buildUrl,
	sendRequest,
	flush,
};
