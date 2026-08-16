// visa-slots-vfs/src/client/retry.js'teki semantiğin axios'a uyarlanmış
// hali: yalnızca geçici ağ hatalarında (bağlantı hiç kurulamadı / koptu),
// en fazla `max_retries` kez, lineer artan bir bekleme ile yeniden dener.
// Servisin kendi döndürdüğü 4xx/5xx gövdeler burada değil, `request.js`'te
// (ServiceError olarak) ele alınır — onlar "geçici" değildir.
const is_transient_network_error = ( err ) => {
	if(!err) return false;

	const message = String(err.message || err);
	const code = String(err.code || '');

	return (
		code === 'ECONNRESET' ||
		code === 'ETIMEDOUT' ||
		code === 'ECONNREFUSED' ||
		code === 'ECONNABORTED' ||
		code === 'EPIPE' ||
		code === 'EAI_AGAIN' ||
		message.includes('socket hang up') ||
		message.includes('network Error') ||
		message.includes('fetch failed')
	);
};

const with_network_retry = async ( fn, { max_retries = 2, delay_ms = 1000 } = {} ) => {
	let attempt = 0;

	// eslint-disable-next-line no-constant-condition
	while(true) {
		try {
			return await fn();
		} catch(err) {
			if(attempt < max_retries && is_transient_network_error(err)) {
				attempt++;
				await new Promise(resolve => setTimeout(resolve, delay_ms * attempt));
				continue;
			}

			throw err;
		}
	}
};

module.exports = {
	is_transient_network_error,
	with_network_retry,
};
