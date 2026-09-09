const config = require('../config');
const { buildUrl, sendRequest } = require('../utils');
const { ChallengeRequestError } = require('../errors');
const { WaitNoCodeError } = require('../errors/rule-errors');

/**
 * Belirtilen numaraya SMS gelene kadar senkron olarak bekler.
 *
 * Süre dolarsa ChallengeTimeoutError fırlatır. Bir `code_regex` verildiyse ve
 * eşleşen SMS'ten kod çıkarılamadıysa ChallengeNoResultError fırlatır
 * (`requireCode: false` ile kapatılabilir).
 *
 * @param {object} options
 * @param {string} options.number - SMS'in bekleneceği alıcı numara (E.164, örn. +905321112233) (Zorunlu)
 * @param {number} [options.timestamp] - Bu andan sonra gelen SMS'ler dikkate alınır (ms veya saniye)
 * @param {string} [options.sender] - Yalnızca bu göndericiden gelen SMS'ler beklenir
 * @param {string} [options.matchRegex] - SMS içeriği filtresi (veya match_regex)
 * @param {string} [options.match_regex]
 * @param {string} [options.codeRegex] - SMS içeriğinden kod çıkarma regex'i (veya code_regex)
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
	if (!options.number) {
		throw new ChallengeRequestError('number parametresi zorunludur.', {
			service: 'numbers'
		});
	}

	const params = {
		number: options.number,
		timestamp: options.timestamp ?? 0
	};

	if (options.sender !== undefined) params.sender = options.sender;

	const matchRegex = options.matchRegex ?? options.match_regex;
	if (matchRegex !== undefined) params.match_regex = matchRegex;

	const codeRegex = options.codeRegex ?? options.code_regex;
	if (codeRegex !== undefined) params.code_regex = codeRegex;

	const url = buildUrl(config.numbersUrl, '/sms/wait', params);

	// bkz. emails.js — aynı desen.
	const needCode = codeRegex != null && (options.requireCode ?? true);

	return sendRequest(url, {
		method: 'GET',
		timeout: options.timeout,
		signal: options.signal,
		service: 'numbers',
		// Çağıranın label'ları önce; `op` en sonda — SDK bunu koruyor.
		labels: { ...options.labels, op: 'numbers.wait' },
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
