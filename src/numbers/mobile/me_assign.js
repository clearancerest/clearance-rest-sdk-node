// POST /providers/mobile/me/assign — `mobile.claim.rest()` ya da
// `mobile.claim.socket_url()` oturumundan okunan tek kullanımlık `token`'ı
// tüketip numarayı bir projeye atar. Aynı projeye tekrar atama no-op'tur.
module.exports = async ( request, { token, number_secret } = {} ) => {
	if(!token) throw new Error('token zorunludur');
	if(!number_secret) throw new Error('number_secret zorunludur');

	return request({ method: 'POST', path: '/providers/mobile/me/assign', body: { token, number_secret } });
};
