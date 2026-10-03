const { buildUrl } = require('../core/url');
const { csv, metadataParams, ifMatchHeaders, paginate } = require('../core/query');
const { ChallengeRequestError } = require('../errors');
const { WaitNoCodeError } = require('../errors/rule-errors');

// Servis fabrikası: `config` (servis kök URL'leri) ve `sendRequest` (bkz. src/core/sender.js)
// bağlamdan gelir; böylece aynı kod hem ortam değişkeniyle yapılandırılan modül singleton'ını
// hem de çağrı başına yapılandırılan `createClient` örneklerini üretir.
function create({ config, sendRequest }) {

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

	// rent/release/list ve referans-veri metotları wait'ten farklı: uzun poll
	// yapmazlar, düz istek/yanıttır. Yanıt zarfı ({ success, ... }) transport
	// kurallarınca ele alınır (src/client.js): { success: false } ->
	// OperationFailedError, HTTP hata -> HttpError. Bu yüzden burada `rules`
	// verilmez (varsayılan: [ [ () => true, 'ok' ] ]).

	// Çağıranın label'ları önce; `op` (+ varsa `number_provider`) en sonda — SDK bunları
	// koruyor, çağıran ezemez (captchas.resolve ile aynı desen).
	function labelsFor(op, options, provider) {
		const labels = { ...options.labels, op };
		if (provider) labels.number_provider = provider;
		return labels;
	}

	/**
	 * Bir veya birden fazla numara kiralar (`POST /providers/{number_provider}/rent`).
	 *
	 * Twilio ile herosms'in kiralama parametreleri farklıdır — bu metot herosms'e
	 * göre şekillenir (varsayılan `numberProvider: 'herosms'`). Twilio için
	 * `{ numberProvider: 'twilio', phoneNumbers: [...] }` geçilebilir.
	 *
	 * @param {object} options
	 * @param {string} [options.numberProvider='herosms']
	 * @param {string} [options.service] - herosms servis kodu (ör. 'afp' = VFS Global) (herosms'te zorunlu)
	 * @param {number|string} [options.country] - herosms sayısal ülke id'si (herosms'te zorunlu)
	 * @param {number} [options.quantity] - kaç numara (1-20); verilirse yanıt her zaman `numbers[]`
	 * @param {number} [options.maxPrice] - aktivasyon başına üst fiyat (veya max_price)
	 * @param {string} [options.operator] - operatör filtresi
	 * @param {string} [options.phoneException] - hariç tutulacak numara önekleri (veya phone_exception)
	 * @param {string|string[]} [options.phoneNumbers] - twilio için E.164 numara(lar) (veya phone_numbers / phoneNumber)
	 * @param {number} [options.timeout]
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels]
	 * @returns {Promise<any>}
	 */
	async function rent(options = {}) {
		const provider = options.numberProvider || 'herosms';
		const body = {};

		if (options.service !== undefined) body.service = options.service;
		if (options.country !== undefined) body.country = options.country;
		if (options.quantity !== undefined) body.quantity = options.quantity;

		const maxPrice = options.maxPrice ?? options.max_price;
		if (maxPrice !== undefined) body.max_price = maxPrice;

		if (options.operator !== undefined) body.operator = options.operator;

		const phoneException = options.phoneException ?? options.phone_exception;
		if (phoneException !== undefined) body.phone_exception = phoneException;

		const phoneNumbers = options.phoneNumbers ?? options.phone_numbers;
		if (phoneNumbers !== undefined) body.phone_numbers = phoneNumbers;
		const phoneNumber = options.phoneNumber ?? options.phone_number;
		if (phoneNumber !== undefined) body.phone_number = phoneNumber;

		if (provider === 'herosms') {
			if (!body.service) throw new ChallengeRequestError('service parametresi zorunludur.', { service: 'numbers' });
			if (body.country === undefined || body.country === null || body.country === '') {
				throw new ChallengeRequestError('country parametresi zorunludur.', { service: 'numbers' });
			}
		}

		return sendRequest(buildUrl(config.numbersUrl, `/providers/${provider}/rent`), {
			method: 'POST',
			body,
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.rent', options, provider),
			meta: { number_provider: provider },
		});
	}

	/**
	 * Bir numarayı serbest bırakır (`POST /release`). Provider satırdan
	 * otomatik belirlenir — herosms'te SMS geldiyse aktivasyon tamamlanır,
	 * gelmediyse iptal edilip bakiye iade edilir.
	 *
	 * @param {object} options
	 * @param {string} options.sid - `numbers/list` cevabındaki `sid` (Twilio'nun providerSid'i de kabul edilir)
	 * @param {number} [options.timeout]
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels]
	 * @returns {Promise<any>}
	 */
	async function release(options = {}) {
		if (!options.sid) {
			throw new ChallengeRequestError('sid parametresi zorunludur.', { service: 'numbers' });
		}
		return sendRequest(buildUrl(config.numbersUrl, '/release'), {
			method: 'POST',
			body: { sid: options.sid },
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.release', options),
		});
	}

	/**
	 * Projeye ait tüm numaraları listeler (`GET /list`). Her satırda
	 * `number_provider` alanı vardır (`twilio` / `mobile` / `herosms`).
	 *
	 * @param {object} [options]
	 * @param {boolean} [options.sync=false] - `true` ise önce Twilio + Hero SMS ile uzlaşır ve sahipsiz Twilio numaralarını varsayılan projeye atar (yazma yan etkisi)
	 * @param {number} [options.timeout]
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels]
	 * @returns {Promise<any>}
	 */
	async function list(options = {}) {
		const params = {};
		if (options.sync) params.sync = 'true';
		return sendRequest(buildUrl(config.numbersUrl, '/list', params), {
			method: 'GET',
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.list', options),
		});
	}

	/**
	 * Provider'ın desteklediği ülkeleri listeler
	 * (`GET /providers/{number_provider}/countries`).
	 *
	 * @param {object} [options]
	 * @param {string} [options.numberProvider='herosms']
	 * @returns {Promise<any>}
	 */
	async function countries(options = {}) {
		const provider = options.numberProvider || 'herosms';
		return sendRequest(buildUrl(config.numbersUrl, `/providers/${provider}/countries`), {
			method: 'GET',
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.countries', options, provider),
			meta: { number_provider: provider },
		});
	}

	/**
	 * herosms servis kodlarını listeler (`GET /providers/herosms/services`).
	 *
	 * @param {object} [options]
	 * @param {number|string} [options.country] - o ülkede sunulan servislerle sınırla
	 * @returns {Promise<any>}
	 */
	async function services(options = {}) {
		const provider = options.numberProvider || 'herosms';
		const params = {};
		if (options.country !== undefined) params.country = options.country;
		return sendRequest(buildUrl(config.numbersUrl, `/providers/${provider}/services`, params), {
			method: 'GET',
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.services', options, provider),
			meta: { number_provider: provider },
		});
	}

	/**
	 * Bir ülke + servis için fiyat/stok (`GET /providers/herosms/prices`).
	 *
	 * @param {object} options
	 * @param {number|string} options.country - herosms sayısal ülke id'si
	 * @param {string} options.service - herosms servis kodu
	 * @returns {Promise<any>}
	 */
	async function prices(options = {}) {
		const provider = options.numberProvider || 'herosms';
		if (options.country === undefined || options.country === null || options.country === '') {
			throw new ChallengeRequestError('country parametresi zorunludur.', { service: 'numbers' });
		}
		if (!options.service) {
			throw new ChallengeRequestError('service parametresi zorunludur.', { service: 'numbers' });
		}
		return sendRequest(buildUrl(config.numbersUrl, `/providers/${provider}/prices`, { country: options.country, service: options.service }), {
			method: 'GET',
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.prices', options, provider),
			meta: { number_provider: provider },
		});
	}

	/**
	 * Twilio'nun kiralanabilir (satın alınmamış) numaralarını listeler
	 * (`GET /providers/twilio/availables`).
	 *
	 * @param {object} options
	 * @param {string} options.country - ISO ülke kodu (`US`, `GB`, `TR`...) (Zorunlu)
	 * @param {boolean} [options.sms=true] - SMS kabiliyeti filtresi
	 * @param {boolean} [options.mms=false] - MMS kabiliyeti filtresi
	 * @param {boolean} [options.voice=false] - Voice kabiliyeti filtresi
	 * @param {string} [options.type='Local'] - Numara tipi: `Local`, `Mobile`, `National`, `TollFree`
	 * @param {number} [options.timeout]
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels]
	 * @returns {Promise<any>}
	 */
	async function availables(options = {}) {
		if (!options.country) {
			throw new ChallengeRequestError('country parametresi zorunludur.', { service: 'numbers' });
		}

		const params = { country: options.country };
		if (options.sms !== undefined) params.sms = options.sms ? 'true' : 'false';
		if (options.mms !== undefined) params.mms = options.mms ? 'true' : 'false';
		if (options.voice !== undefined) params.voice = options.voice ? 'true' : 'false';
		if (options.type !== undefined) params.type = options.type;

		return sendRequest(buildUrl(config.numbersUrl, '/providers/twilio/availables', params), {
			method: 'GET',
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.availables', options, 'twilio'),
			meta: { number_provider: 'twilio' },
		});
	}

	/**
	 * Provider'a göre ülke başına operatör listesini döner
	 * (`GET /providers/{number_provider}/operators`, bugün yalnızca herosms destekler).
	 *
	 * @param {object} [options]
	 * @param {string} [options.numberProvider='herosms']
	 * @param {number|string} [options.country] - o ülkeyle sınırla
	 * @returns {Promise<any>}
	 */
	async function operators(options = {}) {
		const provider = options.numberProvider || 'herosms';
		const params = {};
		if (options.country !== undefined) params.country = options.country;
		return sendRequest(buildUrl(config.numbersUrl, `/providers/${provider}/operators`, params), {
			method: 'GET',
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.operators', options, provider),
			meta: { number_provider: provider },
		});
	}

	/**
	 * Hero SMS'ten SMS'in tekrar gönderilmesini ister
	 * (`POST /providers/{number_provider}/resend`, bugün yalnızca herosms destekler).
	 *
	 * @param {object} options
	 * @param {string} [options.numberProvider='herosms']
	 * @param {string} options.sid - numaranın `numbers.id`'si (`/numbers/list` cevabındaki `sid`) (Zorunlu)
	 * @param {number} [options.timeout]
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels]
	 * @returns {Promise<any>}
	 */
	async function resend(options = {}) {
		const provider = options.numberProvider || 'herosms';
		if (!options.sid) {
			throw new ChallengeRequestError('sid parametresi zorunludur.', { service: 'numbers' });
		}
		return sendRequest(buildUrl(config.numbersUrl, `/providers/${provider}/resend`), {
			method: 'POST',
			body: { sid: options.sid },
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.resend', options, provider),
			meta: { number_provider: provider },
		});
	}

	/**
	 * Bir numarayı bu projeye eklemek için tek kullanımlık bir token/QR üretir
	 * (`POST /providers/mobile/claim/rest`). 30 saniye içinde tüketilmezse geçersizleşir —
	 * canlı/otomatik yenilenen bir akış için `claimSocketUrl()` tercih edilmelidir.
	 *
	 * @param {object} [options]
	 * @param {string} [options.label] - panelin kendi notu
	 * @param {boolean} [options.preview] - `true` ise JSON yerine QR'ı resim olarak döner
	 * @param {number} [options.timeout]
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels]
	 * @returns {Promise<any>}
	 */
	async function claimToken(options = {}) {
		const params = {};
		if (options.preview !== undefined) params.preview = options.preview ? 'true' : 'false';

		const body = {};
		if (options.label !== undefined) body.label = options.label;

		return sendRequest(buildUrl(config.numbersUrl, '/providers/mobile/claim/rest', params), {
			method: 'POST',
			body,
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.claim_token', options, 'mobile'),
			meta: { number_provider: 'mobile' },
		});
	}

	/**
	 * Mobil cihaz eşleştirme WebSocket'inin URL'ini üretir. Önce sunucu tarafında
	 * `X-API-Key` ile tek kullanımlık, kısa ömürlü (60 sn) bir bilet alır
	 * (`POST /providers/mobile/claim/ticket`); dönen URL yalnızca bu bileti taşır,
	 * projenin API anahtarını taşımaz. Bu yüzden URL tarayıcıya verilebilir. URL
	 * ilk bağlantıda tüketilir ve süresi dolmadan açılmalıdır — bkz.
	 * clearance-rest-numbers API.md "GET /providers/mobile/claim/socket".
	 *
	 * @param {object} [options]
	 * @param {string} [options.label] - her `qr` event'inde üretilen token'a yazılan not
	 * @param {number} [options.timeout]
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels]
	 * @returns {Promise<string>}
	 */
	async function claimSocketUrl(options = {}) {
		const body = {};
		if (options.label !== undefined) body.label = options.label;

		const res = await sendRequest(buildUrl(config.numbersUrl, '/providers/mobile/claim/ticket'), {
			method: 'POST',
			body,
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.mobile_claim_ticket', options, 'mobile'),
			meta: { number_provider: 'mobile' },
		});

		const httpUrl = buildUrl(config.numbersUrl, '/providers/mobile/claim/socket', { mobile_claim_ticket: res.mobile_claim_ticket });
		return httpUrl.replace(/^http/, 'ws');
	}

	/**
	 * Mobil eşleştirme uygulamasının (SIM Bridge) en son APK'sını indirmek için
	 * doğrudan bağlantı üretir. HTTP isteği yapmaz, auth gerektirmez.
	 *
	 * @returns {string}
	 */
	function downloadApkUrl() {
		return buildUrl(config.numbersUrl, '/providers/mobile/download_apk');
	}

	/**
	 * `prices()` + `rent()` adımlarını tek çağrıda birleştirir: bir ülke+servis
	 * için önce stok var mı bakar, varsa numarayı kiralar.
	 *
	 * `rent()`'e `maxPrice` GEÇİRMEZ. Hero SMS'te doğru `maxPrice`'ı bulma işi
	 * (maxPrice hiç verilmezse Hero SMS yalnızca kendi doğrudan — genelde boş —
	 * stoğundan çekmeye çalışıp NO_NUMBERS döner; `prices()`'ın raporladığı `cost`
	 * da güvenilir bir taban değil, gerçek anlık tabanın altında kalabiliyor)
	 * SDK'da DEĞİL, numbers servisinde merkezi olarak yapılıyor (bkz.
	 * clearance-rest-numbers `providers/herosms.js` `requestNumber` — `cost`'tan
	 * başlayıp NO_NUMBERS aldıkça katlanarak büyüyen bir tavanla otomatik tekrar
	 * dener). SDK/panel/düz curl gibi her istemcinin bunu kendi başına tekrar
	 * icat etmesine gerek yok; `maxPrice` atlanınca worker devreye girer.
	 *
	 * @param {object} options
	 * @param {string} [options.numberProvider='herosms']
	 * @param {string} options.service - herosms servis kodu (ör. 'afp' = VFS Global) (Zorunlu)
	 * @param {number|string} options.country - herosms sayısal ülke id'si (Zorunlu)
	 * @param {string} [options.operator] - operatör filtresi (rent()'e geçirilir)
	 * @param {string} [options.phoneException] - hariç tutulacak numara önekleri (veya phone_exception)
	 * @param {number} [options.timeout] - hem prices hem rent isteğine uygulanır
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels]
	 * @returns {Promise<any>} rent()'in döndürdüğü ile aynı şekil (`{ success, number }`)
	 */
	async function rentCheapest(options = {}) {
		const provider = options.numberProvider || 'herosms';

		// İki alt çağrı da kendi gerçek `op` etiketini taşır (numbers.prices /
		// numbers.rent) — burada yalnızca ikisini birbirine bağlayan bir iz eklenir.
		const labels = { ...options.labels, via: 'numbers.rent_cheapest' };

		const { prices: price } = await prices({
			numberProvider: provider,
			country: options.country,
			service: options.service,
			timeout: options.timeout,
			signal: options.signal,
			labels,
		});

		if (!price || !price.count) {
			throw new ChallengeRequestError('Bu ülke/servis için stokta numara yok.', {
				service: 'numbers',
				data: price,
			});
		}

		return rent({
			numberProvider: provider,
			service: options.service,
			country: options.country,
			operator: options.operator,
			phoneException: options.phoneException ?? options.phone_exception,
			timeout: options.timeout,
			signal: options.signal,
			labels,
		});
	}

	// Envanter: `/numbers/list`'in süzülebilir, cursor sayfalı ve okuma-only karşılığı (bkz.
	// clearance-rest-numbers API.md "GET /numbers/items"). Öğeler snake_case'tir.
	function itemParams(options) {
		const params = {};
		const status = csv(options.status);
		if (status) params.status = status;
		const providers = csv(options.numberProvider ?? options.number_provider);
		if (providers) params.number_provider = providers;
		const capability = csv(options.capability);
		if (capability) params.capability = capability;
		const phoneNumber = options.phoneNumber ?? options.phone_number;
		if (phoneNumber !== undefined) params.phone_number = phoneNumber;
		if (options.limit !== undefined) params.limit = options.limit;
		if (options.cursor !== undefined) params.cursor = options.cursor;
		return { ...params, ...metadataParams(options) };
	}

	/**
	 * Projenin numara envanterini süzer (`GET /items`): durum, provider, capability, telefon
	 * numarası ve metadata'ya göre; cursor sayfalı. Yanıt: `{ items, next_cursor }`.
	 *
	 * @param {object} [options]
	 * @param {string|string[]} [options.status] - `ACTIVE`, `OFFLINE`, `SIM_REMOVED`, `MOVED`, `RELEASED`, `EXPIRED`, `UNASSIGNED`
	 * @param {string|string[]} [options.numberProvider] - `twilio`, `mobile`, `herosms` (veya number_provider)
	 * @param {string|string[]} [options.capability] - `sms`, `mms`, `voice`, `fax`
	 * @param {string} [options.phoneNumber] - tam eşleşme (E.164)
	 * @param {Record<string, string>} [options.metadata] - `{ owner_id: 'org_1' }` → `metadata.owner_id=org_1`
	 * @param {string|string[]} [options.metadataAbsent] - bu metadata anahtarlarını taşımayanlar
	 * @param {number} [options.limit] - 1-200
	 * @param {string} [options.cursor] - önceki yanıtın `next_cursor`'ı
	 * @param {number} [options.timeout]
	 * @param {AbortSignal} [options.signal]
	 * @param {Record<string, any>} [options.labels]
	 * @returns {Promise<any>}
	 */
	async function search(options = {}) {
		return sendRequest(buildUrl(config.numbersUrl, '/items', itemParams(options)), {
			method: 'GET',
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.search', options),
		});
	}

	/** `search`'ü sayfalar arasında öğe öğe dolaşır (async iterator); cursor'ı kendisi yönetir. */
	async function* iterate(options = {}) {
		yield* paginate((cursor) => search({ ...options, cursor }), 'items', options.cursor);
	}

	function requireId(options) {
		if (!options.id) throw new ChallengeRequestError('id parametresi zorunludur.', { service: 'numbers' });
		return encodeURIComponent(options.id);
	}

	/**
	 * Tek numara (`GET /items/:id`). `id`, `search` öğesindeki `id`'dir (Twilio `providerSid`'i de
	 * kabul edilir). Yanıt: `{ item }`; `item.version` metadata sürümüdür.
	 *
	 * @param {object} options
	 * @param {string} options.id
	 * @returns {Promise<any>}
	 */
	async function get(options = {}) {
		return sendRequest(buildUrl(config.numbersUrl, `/items/${requireId(options)}`), {
			method: 'GET',
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.get', options),
		});
	}

	/**
	 * Numaranın projeye özel metadata'sını JSON Merge Patch ile günceller (`PATCH /items/:id`):
	 * verilen anahtarlar birleştirilir, değeri `null` olan silinir. `ifMatch` verilirse yalnızca
	 * güncel `version` ile eşleşirse uygulanır; aksi halde `ChallengePreconditionError` (HTTP 412,
	 * `currentVersion`) fırlar — aynı numarayı iki harici varlığa yarışarak atamayı önler.
	 *
	 * @param {object} options
	 * @param {string} options.id
	 * @param {Record<string, any>} options.metadata - merge patch (≤ 16 KB, ≤ 5 seviye)
	 * @param {number|string} [options.ifMatch] - beklenen metadata sürümü
	 * @returns {Promise<any>} `{ item }`
	 */
	async function updateMetadata(options = {}) {
		const id = requireId(options);
		if (!options.metadata || typeof options.metadata !== 'object') {
			throw new ChallengeRequestError('metadata parametresi zorunludur ve bir nesne olmalıdır.', { service: 'numbers' });
		}
		return sendRequest(buildUrl(config.numbersUrl, `/items/${id}`), {
			method: 'PATCH',
			body: { metadata: options.metadata },
			headers: ifMatchHeaders(options),
			timeout: options.timeout,
			signal: options.signal,
			service: 'numbers',
			labels: labelsFor('numbers.update_metadata', options),
		});
	}

	return {
		wait,
		rent,
		rentCheapest,
		release,
		list,
		countries,
		services,
		prices,
		availables,
		operators,
		resend,
		claimToken,
		claimSocketUrl,
		downloadApkUrl,
		search,
		iterate,
		get,
		updateMetadata,
	};
}

module.exports = { create };
