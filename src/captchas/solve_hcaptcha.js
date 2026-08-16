const resolve = require('./resolve');
const { ProviderError } = require('../errors');

// nonecap-browser: sqaft-challenges-captchas'ın, gerçek tarayıcıyla hCaptcha
// çözen sqaft-challenges-captchas-hcaptcha mikroservisine yönlendirdiği
// provider. `harness: true` her zaman gönderilir (bkz. captchas servisinin
// API.md'si — doğrulanmış çalışan mod), bu yüzden `sitekey` zorunludur.
//
// Bağımsız NoneCap mikroservisine (proxy, apiKey, harness:false gibi ek
// kontrollerle) doğrudan bağlanmak isterseniz bkz. `sdk.hcaptcha.resolve()`.
module.exports = async ( request, { page_url, sitekey, timeout_ms = 120000 } = {} ) => {
	if(!page_url) throw new Error('page_url zorunludur');
	if(!sitekey) throw new Error('sitekey zorunludur');

	const data = await resolve(request, {
		provider: 'nonecap-browser',
		task: { url: page_url, sitekey, harness: true },
		timeout_ms,
	});

	if(data.error === 'timeout' || data.status === 'timeout') return null;
	if(data.status !== 'solved') throw new ProviderError('nonecap-browser', data.status);

	return data.token;
};
