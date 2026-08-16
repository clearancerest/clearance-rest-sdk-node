// GET /gmail/oauth/start — panelin admin kullanıcının tarayıcısını
// yönlendireceği URL'i üretir (doğrudan browser navigasyonu içindir, bir
// HTTP çağrısı DEĞİLDİR — bu yüzden `request` almaz).
module.exports = ( base_url ) => ({ return_url, client_state } = {}) => {
	if(!return_url) throw new Error('return_url zorunludur');

	const url = new URL('/gmail/oauth/start', base_url);
	url.searchParams.set('return_url', return_url);
	if(client_state) url.searchParams.set('client_state', client_state);

	return url.toString();
};
