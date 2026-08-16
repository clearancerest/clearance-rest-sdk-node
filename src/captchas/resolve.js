// Ham geçiş: sqaft-challenges-captchas'ın tek endpoint'i olan POST /resolve.
// Yanıt normalize edilmez — `{ jobId, waitedMs, ...sağlayıcının_ham_yanıtı }`
// olduğu gibi döner (bkz. servisin API.md'si). `solve_turnstile`,
// `solve_cloudflare`, `solve_hcaptcha`, `solve_image` bunun üstüne kurulan,
// sağlayıcıya özgü yanıt zarfını çözen kısayollardır; burada olmayan bir
// provider/task kombinasyonu için doğrudan bunu kullanın.
module.exports = async ( request, { provider = 'capsolver', task, timeout_ms } = {} ) => {
	if(!task || typeof task !== 'object') throw new Error('task zorunludur');

	return request({
		method: 'POST',
		path: '/resolve',
		body: { provider, task },
		timeout_ms,
	});
};
