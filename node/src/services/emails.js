const config = require('../config');
const { buildUrl, sendRequest } = require('../utils');
const { WaitNoCodeError } = require('../errors/rule-errors');
const { ChallengeRequestError } = require('../errors');

const KNOWN_PROVIDERS = [ 'gmail', 'outlook' ];

function requireProvider(provider) {
	if (!KNOWN_PROVIDERS.includes(provider)) {
		throw new ChallengeRequestError(`emailProvider 'gmail' ya da 'outlook' olmalıdır, alınan: ${provider}`, {
			service: 'emails',
		});
	}
	return provider;
}

// Çağıranın label'ları önce; `op` (+ `email_provider`) en sonda — SDK bunları korur.
function labelsFor(op, options, provider) {
	return { ...options.labels, op, email_provider: provider };
}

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

/**
 * `/{email_provider}/oauth/start`'ı sunucu-sunucu çağırır ve kullanıcının tarayıcısının
 * yönlendirileceği consent URL'ini döner. `client_state` opaktır — callback'te
 * (hem front-channel query'de hem de `oauthResult`'ın gövdesinde) aynen geri gelir;
 * çağıran bunu hangi oturuma/kullanıcıya ait olduğunu doğrulamak için kullanabilir.
 *
 * @param {object} options
 * @param {string} options.emailProvider - `gmail` ya da `outlook` (Zorunlu)
 * @param {string} options.returnUrl - OAuth tamamlandığında dönülecek URL (veya return_url) (Zorunlu)
 * @param {string} options.clientState - opak durum değeri (veya client_state) (Zorunlu)
 * @param {number} [options.timeout]
 * @param {AbortSignal} [options.signal]
 * @param {Record<string, any>} [options.labels]
 * @returns {Promise<any>}
 */
async function oauthStart(options = {}) {
	const provider = requireProvider(options.emailProvider);

	const params = {};
	const returnUrl = options.returnUrl ?? options.return_url;
	if (returnUrl !== undefined) params.return_url = returnUrl;
	const clientState = options.clientState ?? options.client_state;
	if (clientState !== undefined) params.client_state = clientState;

	return sendRequest(buildUrl(config.emailsUrl, `/${provider}/oauth/start`, params), {
		method: 'GET',
		timeout: options.timeout,
		signal: options.signal,
		service: 'emails',
		labels: labelsFor('emails.oauth_start', options, provider),
		meta: { email_provider: provider },
	});
}

/**
 * `/{email_provider}/oauth/callback`'ten sonra üretilen tek kullanımlık `token`'ı
 * sunucu-sunucu teyit eder. Token ilk okunuşta silinir — bir callback isteği
 * başına yalnızca bir kez çağrılmalıdır.
 *
 * @param {object} options
 * @param {string} options.emailProvider - `gmail` ya da `outlook` (Zorunlu)
 * @param {string} options.token - `oauth/callback`'in ürettiği tek kullanımlık token (Zorunlu)
 * @param {number} [options.timeout]
 * @param {AbortSignal} [options.signal]
 * @param {Record<string, any>} [options.labels]
 * @returns {Promise<any>}
 */
async function oauthResult(options = {}) {
	const provider = requireProvider(options.emailProvider);
	if (!options.token) {
		throw new ChallengeRequestError('token parametresi zorunludur.', { service: 'emails' });
	}

	return sendRequest(buildUrl(config.emailsUrl, `/${provider}/oauth/result`, { token: options.token }), {
		method: 'GET',
		timeout: options.timeout,
		signal: options.signal,
		service: 'emails',
		labels: labelsFor('emails.oauth_result', options, provider),
		meta: { email_provider: provider },
	});
}

/**
 * Bu tenant için bağlı tüm hesapları (`emailProvider`'a göre gmail veya outlook)
 * listeler (`GET /{email_provider}/accounts`). Token'lar asla dönmez.
 *
 * @param {object} options
 * @param {string} options.emailProvider - `gmail` ya da `outlook` (Zorunlu)
 * @param {number} [options.timeout]
 * @param {AbortSignal} [options.signal]
 * @param {Record<string, any>} [options.labels]
 * @returns {Promise<any>}
 */
async function accounts(options = {}) {
	const provider = requireProvider(options.emailProvider);

	return sendRequest(buildUrl(config.emailsUrl, `/${provider}/accounts`), {
		method: 'GET',
		timeout: options.timeout,
		signal: options.signal,
		service: 'emails',
		labels: labelsFor('emails.accounts', options, provider),
		meta: { email_provider: provider },
	});
}

/**
 * Bir hesabın watch/subscription'ını durdurur ve kaydını siler
 * (`POST /{email_provider}/accounts/disconnect`). Hesap zaten bağlı değilse servis
 * `404` döner — bu durumda `ChallengeRequestError` fırlar (`getStatus() === 404`
 * ile ayırt edilebilir, bkz. README "Hatalar").
 *
 * @param {object} options
 * @param {string} options.emailProvider - `gmail` ya da `outlook` (Zorunlu)
 * @param {string} options.email - bağlantısı kesilecek hesabın adresi (Zorunlu)
 * @param {number} [options.timeout]
 * @param {AbortSignal} [options.signal]
 * @param {Record<string, any>} [options.labels]
 * @returns {Promise<any>}
 */
async function disconnect(options = {}) {
	const provider = requireProvider(options.emailProvider);
	if (!options.email) {
		throw new ChallengeRequestError('email parametresi zorunludur.', { service: 'emails' });
	}

	return sendRequest(buildUrl(config.emailsUrl, `/${provider}/accounts/disconnect`), {
		method: 'POST',
		body: { email: options.email },
		timeout: options.timeout,
		signal: options.signal,
		service: 'emails',
		labels: labelsFor('emails.disconnect', options, provider),
		meta: { email_provider: provider },
	});
}

module.exports = {
	wait,
	oauthStart,
	oauthResult,
	accounts,
	disconnect,
};
