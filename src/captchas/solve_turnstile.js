const resolve = require('./resolve');
const { ProviderError } = require('../errors');

// capsolver'ın AntiTurnstileTaskProxyLess'i — sayfanın kendi proxy'sine
// ihtiyaç duymadan (Cloudflare Turnstile'ın görünmez/checkbox modu) bir
// token üretir. `visa-slots-vfs/src/challenges/captchas/solve_turnstile_login.js`'in
// genel amaçlı karşılığı.
module.exports = async ( request, { website_url, website_key, timeout_ms = 120000 } = {} ) => {
	if(!website_url) throw new Error('website_url zorunludur');
	if(!website_key) throw new Error('website_key zorunludur');

	const data = await resolve(request, {
		provider: 'capsolver',
		task: { type: 'AntiTurnstileTaskProxyLess', websiteURL: website_url, websiteKey: website_key },
		timeout_ms,
	});

	if(data.error === 'timeout') return null;
	if(data.errorId) throw new ProviderError('capsolver', data.errorCode, data.errorDescription);

	return data.solution.token;
};
