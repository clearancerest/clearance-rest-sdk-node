module.exports = async ( project_request, { country, sms, mms, voice, type } = {} ) => {
	if(!country) throw new Error('country zorunludur');

	return project_request({
		method: 'GET',
		path: '/providers/twilio/availables',
		params: { country, sms, mms, voice, type },
	});
};
