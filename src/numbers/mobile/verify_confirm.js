// POST /providers/mobile/verify/confirm — `code` ya da `sms_body`'den en az
// biri zorunlu (`code` verilmişse önceliklidir). Başarılı olursa yanıtta
// yalnızca BU çağrıda görünen bir `number_secret` üretir/rotate eder.
module.exports = async ( request, { verification_id, code, sms_body, carrier_name } = {} ) => {
	if(!verification_id) throw new Error('verification_id zorunludur');
	if(!code && !sms_body) throw new Error('code veya sms_body zorunludur');

	return request({
		method: 'POST',
		path: '/providers/mobile/verify/confirm',
		body: { verification_id, code, sms_body, carrier_name },
	});
};
