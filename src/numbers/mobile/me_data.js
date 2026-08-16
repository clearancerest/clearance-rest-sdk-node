// GET /providers/mobile/me/data — auth: number_secret query parametresi.
module.exports = async ( request, { number_secret } = {} ) => {
	if(!number_secret) throw new Error('number_secret zorunludur');

	return request({ method: 'GET', path: '/providers/mobile/me/data', params: { number_secret } });
};
