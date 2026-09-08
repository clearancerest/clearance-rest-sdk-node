const config = require('../config');
const { buildUrl, sendRequest } = require('../utils');
const { ChallengeError } = require('../errors');

/**
 * Captcha çözüm isteği gönderir ve çözüm gelene kadar bekler.
 *
 * @param {object} options
 * @param {object} options.task - Sağlayıcıya gönderilecek task objesi (Zorunlu)
 * @param {string} [options.provider='capsolver'] - Sağlayıcı ('capsolver', '2captcha', 'nonecap', 'nonecap-browser')
 * @param {number} [options.timeout] - Maksimum bekleme süresi (ms)
 * @param {AbortSignal} [options.signal] - çağıranın iptal sinyali
 * @returns {Promise<any>}
 */
async function resolve(options = {}) {
	if (!options.task || typeof options.task !== 'object') {
		throw new ChallengeError('task alanı zorunludur ve bir nesne olmalıdır.', {
			service: 'captchas'
		});
	}

	const url = buildUrl(config.captchasUrl, '/resolve');
	const body = {
		task: options.task
	};

	if (options.provider) {
		body.provider = options.provider;
	}

	return sendRequest(url, {
		method: 'POST',
		body,
		timeout: options.timeout,
		signal: options.signal,
		service: 'captchas',
		labels: { op: 'captchas.resolve', provider: options.provider || 'capsolver' }
	});
}

module.exports = {
	resolve
};
