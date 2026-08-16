const configs = require('../configs');

// GET /sms/wait
module.exports = async ( { number, timestamp, sender, match_regex, code_regex, timeout_ms } = {} ) => {
	const url = new URL('/sms/wait', configs.numbers_base_url);
	for(const [ key, value ] of Object.entries({ number, timestamp, sender, match_regex, code_regex })) {
		if(value !== undefined) url.searchParams.set(key, value);
	}

	const response = await fetch(url, {
		headers: timeout_ms !== undefined ? { 'X-Service-Timeout': String(timeout_ms) } : undefined,
	});

	return response.json();
};
