const { ChallengeError, ChallengeTimeoutError } = require('./errors');

/**
 * URL ve query parametrelerini birleştirerek tam URL oluşturur.
 *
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

/**
 * Servis isteklerini yürütür, X-Service-Timeout header'ını ekler ve hataları normalize eder.
 *
 * @param {string} url
 * @param {object} options
 * @param {'GET'|'POST'} [options.method='GET']
 * @param {object} [options.headers]
 * @param {any} [options.body]
 * @param {number} [options.timeout] - X-Service-Timeout için ms cinsinden bekleme süresi
 * @param {string} [options.service] - Servis adı
 * @returns {Promise<any>}
 */
async function sendRequest(url, options = {}) {
	const {
		method = 'GET',
		headers = {},
		body,
		timeout,
		service = 'challenges'
	} = options;

	const reqHeaders = { ...headers };

	if (body && typeof body === 'object') {
		reqHeaders['content-type'] = 'application/json';
	}

	if (timeout !== undefined && timeout !== null) {
		reqHeaders['X-Service-Timeout'] = String(Math.floor(Number(timeout)));
	}

	let response;
	try {
		response = await fetch(url, {
			method,
			headers: reqHeaders,
			body: body ? JSON.stringify(body) : undefined
		});
	} catch (err) {
		throw new ChallengeError(`Ağ isteği başarısız oldu: ${err.message}`, {
			service,
			data: err
		});
	}

	let data;
	const contentType = response.headers.get('content-type') || '';
	if (contentType.includes('application/json')) {
		try {
			data = await response.json();
		} catch {
			data = null;
		}
	} else {
		data = await response.text();
	}

	// Timeout kontrolü (servisler timeout durumunda 200 dönebilir)
	if (data && typeof data === 'object') {
		if (data.error === 'timeout' || (data.success === false && data.error === 'timeout')) {
			throw new ChallengeTimeoutError('İstek zaman aşımına uğradı (servis timeout)', {
				service,
				status: response.status,
				data,
				waitedMs: data.waitedMs,
				jobId: data.jobId
			});
		}
	}

	// HTTP Hata Kontrolü
	if (!response.ok) {
		const errorMsg =
			(data && typeof data === 'object' && data.error) ||
			(typeof data === 'string' && data) ||
			`HTTP Hatası: ${response.status} ${response.statusText}`;

		throw new ChallengeError(errorMsg, {
			status: response.status,
			service,
			data
		});
	}

	// Başarısızlık bayrağı kontrolü
	if (data && typeof data === 'object' && data.success === false) {
		throw new ChallengeError(data.error || 'İşlem başarısız oldu', {
			status: response.status,
			service,
			data
		});
	}

	return data;
}

module.exports = {
	buildUrl,
	sendRequest
};
