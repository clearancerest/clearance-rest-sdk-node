module.exports = async ( request, { number_secret } = {} ) => {
	if(!number_secret) throw new Error('number_secret zorunludur');

	return request({ method: 'POST', path: '/providers/mobile/me/unassign', body: { number_secret } });
};
