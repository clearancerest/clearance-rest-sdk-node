const configs = require('../configs');

module.exports = async ( { provider = 'capsolver', task, timeout_ms } = {} ) => {
	const response = await fetch(`${configs.captchas_base_url}/resolve`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			...( timeout_ms !== undefined ? { 'X-Service-Timeout': String(timeout_ms) } : {} ),
		},
		body: JSON.stringify({ provider, task }),
	});

	return response.json();
};
