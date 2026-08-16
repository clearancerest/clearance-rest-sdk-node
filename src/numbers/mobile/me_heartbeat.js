module.exports = async ( request, { number_secret, present = true, carrier_name } = {} ) => {
	if(!number_secret) throw new Error('number_secret zorunludur');

	return request({
		method: 'POST',
		path: '/providers/mobile/me/heartbeat',
		body: { number_secret, present, carrier_name },
	});
};
