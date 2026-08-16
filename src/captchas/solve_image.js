const resolve = require('./resolve');
const { ProviderError } = require('../errors');

// 2captcha'nın ImageToTextTask'ı — base64 bir görseli OCR ile çözer (ör.
// e-postayla gelen bir OTP görseli).
module.exports = async ( request, { body, timeout_ms = 120000 } = {} ) => {
	if(!body) throw new Error('body (base64 görsel verisi) zorunludur');

	const data = await resolve(request, {
		provider: '2captcha',
		task: { type: 'ImageToTextTask', body },
		timeout_ms,
	});

	if(data.error === 'timeout') return null;
	if(String(data.code).startsWith('ERROR_')) throw new ProviderError('2captcha', data.code);

	return data.code ?? null;
};
