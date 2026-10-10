const { buildUrl } = require('../core/url');
const { csv, metadataParams, ifMatchHeaders, paginate } = require('../core/query');
const { WaitNoCodeError } = require('../errors/rule-errors');
const { ChallengeRequestError } = require('../errors');

// Servis fabrikası: `config` (servis kök URL'leri) ve `sendRequest` (bkz. src/core/sender.js)
// bağlamdan gelir; böylece aynı kod hem ortam değişkeniyle yapılandırılan modül singleton'ını
// hem de çağrı başına yapılandırılan `createClient` örneklerini üretir.
function create({ config, sendRequest }) {

	const OAUTH_PROVIDERS = [ 'gmail', 'outlook' ];
	const DISCONNECT_PROVIDERS = [ ...OAUTH_PROVIDERS, 'cloudflare' ];

	function requireProvider(provider, allowed = OAUTH_PROVIDERS) {
		if (!allowed.includes(provider)) {
			const names = allowed.map((name) => `'${name}'`).join(' or ');
			throw new ChallengeRequestError(`emailProvider must be ${names}, got: ${provider}`, {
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
			throw new ChallengeRequestError('token is required.', { service: 'emails' });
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
	 * (`POST /{email_provider}/accounts/disconnect`). Cloudflare adreslerinde yalnızca kayıt
	 * silinir. Hesap zaten bağlı değilse servis `404` döner — bu durumda `ChallengeRequestError`
	 * fırlar (`getStatus() === 404` ile ayırt edilebilir, bkz. README "Hatalar").
	 *
	 * @param {object} options
	 * @param {string} options.emailProvider - `gmail`, `outlook` ya da `cloudflare` (Zorunlu)
	 * @param {string} options.email - bağlantısı kesilecek hesabın adresi (Zorunlu)
	 * @param {number} [options.timeout]
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels]
	 * @returns {Promise<any>}
	 */
	async function disconnect(options = {}) {
		const provider = requireProvider(options.emailProvider, DISCONNECT_PROVIDERS);
		if (!options.email) {
			throw new ChallengeRequestError('email is required.', { service: 'emails' });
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

	/**
	 * Projeye atanmış `cloudflare` hesabının alan adları (`GET /cloudflare/domains`); adresler yalnızca
	 * bu alan adlarında eklenebilir. Hesap atanmamışsa liste boştur. Yanıt: `{ success, domains }`.
	 *
	 * @param {object} [options]
	 * @param {number} [options.timeout]
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels]
	 * @returns {Promise<any>}
	 */
	async function listCloudflareDomains(options = {}) {
		return sendRequest(buildUrl(config.emailsUrl, '/cloudflare/domains'), {
			method: 'GET',
			timeout: options.timeout,
			signal: options.signal,
			service: 'emails',
			labels: labelsFor('emails.list_cloudflare_domains', options, 'cloudflare'),
			meta: { email_provider: 'cloudflare' },
		});
	}

	/**
	 * Cloudflare Email Routing adresini projeye ekler (`POST /cloudflare/accounts`). Adresin alan adı,
	 * projeye atanmış `cloudflare` hesabında tanımlı olmalıdır; adres zaten kayıtlıysa servis `409`
	 * döner (`ChallengeRequestError`, `getStatus() === 409`). Yanıt: `{ success, account }`.
	 *
	 * @param {object} options
	 * @param {string} options.email - eklenecek adres (Zorunlu)
	 * @param {number} [options.timeout]
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels]
	 * @returns {Promise<any>}
	 */
	async function addCloudflareAddress(options = {}) {
		if (!options.email) {
			throw new ChallengeRequestError('email is required.', { service: 'emails' });
		}

		return sendRequest(buildUrl(config.emailsUrl, '/cloudflare/accounts'), {
			method: 'POST',
			body: { email: options.email },
			timeout: options.timeout,
			signal: options.signal,
			service: 'emails',
			labels: labelsFor('emails.add_cloudflare_address', options, 'cloudflare'),
			meta: { email_provider: 'cloudflare' },
		});
	}

	// Hesap envanteri: tüm provider'ları (Gmail, Outlook, Cloudflare adresleri) kapsayan birleşik,
	// süzülebilir ve cursor sayfalı liste (bkz. clearance-rest-emails API.md "GET /emails/accounts").
	function requireEmail(options) {
		if (!options.email) throw new ChallengeRequestError('email is required.', { service: 'emails' });
		return encodeURIComponent(options.email);
	}

	/**
	 * Projenin tüm e-posta hesaplarını süzer (`GET /accounts`). Yanıt: `{ accounts, next_cursor }`;
	 * token alanları asla dönmez. `accounts()` provider başına liste verir, bu uç hepsini birleştirir.
	 *
	 * @param {object} [options]
	 * @param {string|string[]} [options.status] - `CONNECTED`, `RENEWING`, `REAUTH_REQUIRED`
	 * @param {string|string[]} [options.emailProvider] - `gmail`, `outlook`, `cloudflare` (veya email_provider)
	 * @param {string} [options.email] - tam eşleşme
	 * @param {Record<string, string>} [options.metadata] - `{ owner_id: 'org_1' }` → `metadata.owner_id=org_1`
	 * @param {string|string[]} [options.metadataAbsent] - bu metadata anahtarlarını taşımayanlar
	 * @param {number} [options.limit] - 1-200
	 * @param {string} [options.cursor] - önceki yanıtın `next_cursor`'ı
	 * @param {number} [options.timeout]
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels]
	 * @returns {Promise<any>}
	 */
	async function searchAccounts(options = {}) {
		const params = {};
		const status = csv(options.status);
		if (status) params.status = status;
		const providers = csv(options.emailProvider ?? options.email_provider);
		if (providers) params.email_provider = providers;
		if (options.email !== undefined) params.email = options.email;
		if (options.limit !== undefined) params.limit = options.limit;
		if (options.cursor !== undefined) params.cursor = options.cursor;

		return sendRequest(buildUrl(config.emailsUrl, '/accounts', { ...params, ...metadataParams(options) }), {
			method: 'GET',
			timeout: options.timeout,
			signal: options.signal,
			service: 'emails',
			labels: { ...options.labels, op: 'emails.search_accounts' },
		});
	}

	/** `searchAccounts`'u sayfalar arasında hesap hesap dolaşır (async iterator). */
	async function* iterateAccounts(options = {}) {
		yield* paginate((cursor) => searchAccounts({ ...options, cursor }), 'accounts', options.cursor);
	}

	/**
	 * Tek hesap (`GET /accounts/:email`). Yanıt: `{ account }`; `account.version` metadata sürümüdür.
	 *
	 * @param {object} options
	 * @param {string} options.email
	 * @returns {Promise<any>}
	 */
	async function getAccount(options = {}) {
		return sendRequest(buildUrl(config.emailsUrl, `/accounts/${requireEmail(options)}`), {
			method: 'GET',
			timeout: options.timeout,
			signal: options.signal,
			service: 'emails',
			labels: { ...options.labels, op: 'emails.get_account' },
		});
	}

	/**
	 * Hesabın projeye özel metadata'sını JSON Merge Patch ile günceller (`PATCH /accounts/:email`):
	 * verilen anahtarlar birleştirilir, değeri `null` olan silinir. `ifMatch` verilirse yalnızca güncel
	 * `version` ile eşleşirse uygulanır; aksi halde `ChallengePreconditionError` (HTTP 412,
	 * `currentVersion`) fırlar.
	 *
	 * @param {object} options
	 * @param {string} options.email
	 * @param {Record<string, any>} options.metadata - merge patch (≤ 16 KB, ≤ 5 seviye)
	 * @param {number|string} [options.ifMatch] - beklenen metadata sürümü
	 * @returns {Promise<any>} `{ account }`
	 */
	async function updateAccountMetadata(options = {}) {
		const email = requireEmail(options);
		if (!options.metadata || typeof options.metadata !== 'object') {
			throw new ChallengeRequestError('metadata is required and must be an object.', { service: 'emails' });
		}
		return sendRequest(buildUrl(config.emailsUrl, `/accounts/${email}`), {
			method: 'PATCH',
			body: { metadata: options.metadata },
			headers: ifMatchHeaders(options),
			timeout: options.timeout,
			signal: options.signal,
			service: 'emails',
			labels: { ...options.labels, op: 'emails.update_account_metadata' },
		});
	}

	return {
		wait,
		oauthStart,
		oauthResult,
		accounts,
		disconnect,
		listCloudflareDomains,
		addCloudflareAddress,
		searchAccounts,
		iterateAccounts,
		getAccount,
		updateAccountMetadata,
	};
}

module.exports = { create };
