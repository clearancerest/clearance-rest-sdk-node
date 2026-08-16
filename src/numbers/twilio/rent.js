// `phone_numbers` (array) verilirse `phone_number` yok sayılır — servisin
// kendi davranışı (bkz. API.md), burada da bilerek aynen korunuyor.
module.exports = async ( project_request, { phone_number, phone_numbers } = {} ) => {
	if(!phone_number && !phone_numbers) throw new Error('phone_number veya phone_numbers zorunludur');

	return project_request({
		method: 'POST',
		path: '/providers/twilio/rent',
		body: phone_numbers ? { phone_numbers } : { phone_number },
	});
};
