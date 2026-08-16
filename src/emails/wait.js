const configs = require('../configs');

// GET /get-email
module.exports = async ( { email_account, email_sender, timestamp, match_regex, code_regex, timeout_ms } = {} ) => {
	const url = new URL('/get-email', configs.emails_base_url);
	for(const [ key, value ] of Object.entries({ email_account, email_sender, timestamp, match_regex, code_regex })) {
		if(value !== undefined) url.searchParams.set(key, value);
	}

	const response = await fetch(url, {
		headers: timeout_ms !== undefined ? { 'X-Service-Timeout': String(timeout_ms) } : undefined,
	});

	return response.json();
};
