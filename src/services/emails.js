const config = require('../config');
const { buildUrl, sendRequest } = require('../utils');
const { WaitNoCodeError } = require('../errors/rule-errors');

/**
 * Eşleşen bir e-posta gelene kadar senkron olarak bekler.
 *
 * Süre dolarsa ChallengeTimeoutError fırlatır. Bir `code_regex` verildiyse ve
 * eşleşen e-postadan kod çıkarılamadıysa ChallengeNoResultError fırlatır
 * (`requireCode: false` ile kapatılabilir — o zaman `{ code: null, ... }` döner).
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
 * @param {boolean} [options.requireCode=true] - code_regex verildiyse kod zorunlu mu
 * @param {Record<string, any>} [options.labels] - inspector'a taşınacak ek facet
 *   label'ları (ör. `{ account_id, mission_code }`). SDK'nın `op` label'ını EZEMEZ;
 *   `with_labels(...)` bağlamıyla da birleşir (bkz. README "Labels").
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

	// code_regex + requireCode mantığı "hangi kuralı dahil et"e indirgeniyor: kod zorunluysa
	// eksik-kod kuralı öne konur, aksi halde sadece 'ok'. Sınıflandırma motorda çalışır
	// (bkz. @sqaft/reverse-client "Rule kontratı").
	const needCode = codeRegex != null && (options.requireCode ?? true);

	return sendRequest(url, {
		method: 'GET',
		timeout: options.timeout,
		signal: options.signal,
		service: 'emails',
		// Çağıranın label'ları önce; `op` en sonda — SDK bunu koruyor.
		labels: { ...options.labels, op: 'emails.wait' },
		rules: needCode
			? [
				[ d => d == null || d.code == null || d.code === '', WaitNoCodeError ],
				[ () => true, 'ok' ],
			]
			: [ [ () => true, 'ok' ] ],
	});
}

module.exports = {
	wait,
};
