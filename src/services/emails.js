const config = require('../config');
const { buildUrl, sendRequest } = require('../utils');

/**
 * Eşleşen bir e-posta gelene kadar senkron olarak bekler.
 *
 * @param {object} [options]
 * @param {string} [options.emailAccount] - Alıcı e-posta adresi (veya email_account)
 * @param {string} [options.email_account]
 * @param {string} [options.emailSender] - Gönderici e-posta adresi (veya email_sender)
 * @param {string} [options.email_sender]
 * @param {number} [options.timestamp] - Bu andan sonra gelen e-postalar dikkate alınır
 * @param {string} [options.matchRegex] - E-posta içeriği filtresi (veya match_regex)
 * @param {string} [options.match_regex]
 * @param {string} [options.codeRegex] - E-posta içeriğinden kod çıkarma regex'i (veya code_regex)
 * @param {string} [options.code_regex]
 * @param {number} [options.timeout] - Maksimum bekleme süresi (ms)
 * @param {AbortSignal} [options.signal] - çağıranın iptal sinyali
 * @returns {Promise<any>}
 */
async function wait(options = {}) {
	const params = {};

	const emailAccount = options.emailAccount ?? options.email_account;
	if (emailAccount !== undefined) params.email_account = emailAccount;

	const emailSender = options.emailSender ?? options.email_sender;
	if (emailSender !== undefined) params.email_sender = emailSender;

	const timestamp = options.timestamp;
	if (timestamp !== undefined) params.timestamp = timestamp;

	const matchRegex = options.matchRegex ?? options.match_regex;
	if (matchRegex !== undefined) params.match_regex = matchRegex;

	const codeRegex = options.codeRegex ?? options.code_regex;
	if (codeRegex !== undefined) params.code_regex = codeRegex;

	const url = buildUrl(config.emailsUrl, '/get-email', params);

	return sendRequest(url, {
		method: 'GET',
		timeout: options.timeout,
		signal: options.signal,
		service: 'emails',
		labels: { op: 'emails.wait' }
	});
}

module.exports = {
	wait,
};
