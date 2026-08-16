const { ServiceError } = require('../errors');

// GET /sms/wait — bir numaraya gelecek SMS'i senkron bekler. `number` E.164
// olmalı; axios `params` serileştirmesi `+`'ı doğru encode eder, elle
// `%2B` yapmanıza gerek yok (bkz. servisin API.md'sindeki curl notu — o not
// çıplak curl için, burada geçerli değil).
//
// Süre dolarsa `null` döner. `X-Project-Key` gerektirmez (bkz. servisin API.md'si
// § Proje İzolasyonu — bu uç tek global SmsInbox DO'su üzerinden, alıcı
// numaraya göre eşleşir).
module.exports = async ( request, {
	number,
	timestamp,
	sender,
	match_regex,
	code_regex,
	timeout_ms = 180000,
} = {} ) => {
	if(!number) throw new Error('number zorunludur');
	if(!timestamp) throw new Error('timestamp zorunludur');

	const data = await request({
		method: 'GET',
		path: '/sms/wait',
		params: { number, timestamp, sender, match_regex, code_regex },
		timeout_ms,
	});

	if(data?.success === false) {
		if(data.error === 'timeout') return null;
		throw new ServiceError('numbers', 200, data);
	}

	return data;
};
