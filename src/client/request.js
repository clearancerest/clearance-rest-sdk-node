const { with_network_retry } = require('./retry');
const { ServiceError } = require('../errors');

// X-Service-Timeout dolduğunda asılı kalmasın diye axios'un kendi socket
// timeout'una eklenen pay. Servis "süre doldu" cevabını (HTTP 200 + { error:
// "timeout" }) X-Service-Timeout süresi içinde vermeli; bu payın amacı yalnızca
// ağ/hattaki beklenmedik bir gecikmeye karşı bir üst sınır koymak.
const TIMEOUT_GRACE_MS = 15000;

const normalize_error_body = ( data, response_type ) => {
	if(response_type !== 'arraybuffer' || !Buffer.isBuffer(data)) return data;

	try {
		return JSON.parse(data.toString('utf8'));
	} catch {
		return data.toString('utf8');
	}
};

// axios instance'ını, servisin adını bilen tek bir `request(options)`
// fonksiyonuna sarar. `timeout_ms` verilirse hem X-Service-Timeout header'ı
// olarak gönderilir hem de axios'un socket timeout'unu sınırlar; verilmezse
// (undefined/null) servis sınırsız bekler (bkz. her servisin API.md'si).
module.exports = ( axios_instance, service ) => async ({
	method = 'GET',
	path,
	params,
	body,
	headers = {},
	timeout_ms,
	response_type,
	retry,
} = {}) => {
	const request_headers = { ...headers };

	if(timeout_ms !== undefined && timeout_ms !== null) {
		request_headers['X-Service-Timeout'] = String(timeout_ms);
	}

	const response = await with_network_retry(() => axios_instance.request({
		method,
		url: path,
		params,
		data: body,
		headers: request_headers,
		responseType: response_type,
		timeout: timeout_ms ? timeout_ms + TIMEOUT_GRACE_MS : 0,
	}), retry);

	if(response.status >= 400) {
		throw new ServiceError(service, response.status, normalize_error_body(response.data, response_type));
	}

	return response.data;
};
