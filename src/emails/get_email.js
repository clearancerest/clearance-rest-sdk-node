const { ServiceError } = require('../errors');

// Eşleşen bir e-posta gelene kadar senkron bekler (bkz. sqaft-challenges-emails
// API.md § GET /get-email). `match_regex` e-postayı seçer (filtre),
// `code_regex` seçilen e-postadan bir değer çıkarır (`code` alanına) — ikisi
// bağımsızdır. Hepsi opsiyoneldir; hiçbiri verilmezse gelen bir sonraki
// e-posta beklenir.
//
// Süre dolarsa (`X-Service-Timeout`) `null` döner — istisna fırlatmaz.
// Aksi halde e-postanın tüm alanlarını (`code`, `messageId`, `date`, `to`,
// `from`, `subject`, `text`, `html`, `headers`, `attachments`) içeren ham
// yanıtı döner.
module.exports = async ( request, {
	email_account,
	email_sender,
	timestamp,
	match_regex,
	code_regex,
	timeout_ms = 90000,
} = {} ) => {
	const data = await request({
		method: 'GET',
		path: '/get-email',
		params: { email_account, email_sender, timestamp, match_regex, code_regex },
		timeout_ms,
	});

	if(data?.success === false) {
		if(data.error === 'timeout') return null;
		throw new ServiceError('emails', 200, data);
	}

	return data;
};
