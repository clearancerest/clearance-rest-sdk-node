const resolve = require('./resolve');
const { ProviderError } = require('../errors');
const { normalize_cookies } = require('../utils');

// capsolver'ın AntiCloudflareTask'ı — Cloudflare'ın tam sayfa interaktif
// "Just a moment…" challenge'ını (Turnstile widget'ından farklı, düşük
// itibarlı IP'lerde tetiklenen mekanizma) çözer.
//
// ⚠️ Bu fonksiyon hedef sayfayı KENDİSİ ÇEKMEZ — `html`, `user_agent` ve
// (varsa) `proxy` çağıran taraftan gelmelidir. Sebep: bu SDK axios kullanır,
// axios'un Cloudflare karşısında güvenilir bir TLS/JA3 impersonation'ı yok;
// axios ile çekilen bir HTML muhtemelen zaten challenge'a takılmış/yanlış bir
// sayfa olur ve o hatalı HTML sağlayıcıya gönderilmiş olur. Sayfayı gerçek
// tarayıcı parmak izi taşıyan bir HTTP client'ınızla (impit, patchright, ...)
// siz çekin, `html`/`user_agent`'ı buraya geçirin.
module.exports = async ( request, { website_url, proxy, user_agent, html, timeout_ms = 120000 } = {} ) => {
	if(!website_url) throw new Error('website_url zorunludur');
	if(!user_agent) throw new Error('user_agent zorunludur');
	if(!html) throw new Error('html zorunludur (bkz. dosya başındaki not — bu fonksiyon sayfayı kendisi çekmez)');

	const data = await resolve(request, {
		provider: 'capsolver',
		task: { type: 'AntiCloudflareTask', websiteURL: website_url, proxy, userAgent: user_agent, html },
		timeout_ms,
	});

	if(data.error === 'timeout') return null;
	if(data.errorId) throw new ProviderError('capsolver', data.errorCode, data.errorDescription);

	return {
		token: data.solution.token,
		cookies: normalize_cookies(data.solution.cookies),
		user_agent: data.solution.userAgent ?? user_agent,
	};
};
