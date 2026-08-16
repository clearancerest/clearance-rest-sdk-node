// POST /providers/mobile/verify/start — auth yok, public + rate-limited.
// Bir telefon numarasına (Twilio'dan telefona) doğrulama kodu gönderir.
module.exports = async ( request, { phone_number } = {} ) => {
	if(!phone_number) throw new Error('phone_number zorunludur');

	return request({ method: 'POST', path: '/providers/mobile/verify/start', body: { phone_number } });
};
