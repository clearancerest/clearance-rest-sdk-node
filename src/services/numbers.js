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

// rent/release/list ve referans-veri metotları wait'ten farklı: uzun poll
// yapmazlar, düz istek/yanıttır. Yanıt zarfı ({ success, ... }) transport
// kurallarınca ele alınır (src/client.js): { success: false } ->
// OperationFailedError, HTTP hata -> HttpError. Bu yüzden burada `rules`
// verilmez (varsayılan: [ [ () => true, 'ok' ] ]).

// Çağıranın label'ları önce; `op` (+ varsa `provider`) en sonda — SDK bunları
// koruyor, çağıran ezemez (captchas.resolve ile aynı desen).
function labelsFor(op, options, provider) {
	const labels = { ...options.labels, op };
	if (provider) labels.provider = provider;
	return labels;
}

/**
 * Bir veya birden fazla numara kiralar (`POST /providers/{provider}/rent`).
 *
 * Twilio ile herosms'in kiralama parametreleri farklıdır — bu metot herosms'e
 * göre şekillenir (varsayılan `provider: 'herosms'`). Twilio için
 * `{ provider: 'twilio', phoneNumbers: [...] }` geçilebilir.
 *
 * @param {object} options
 * @param {string} [options.provider='herosms']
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
	const provider = options.provider || 'herosms';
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
		meta: { provider },
	});
}

/**
 * Bir numarayı serbest bırakır (`POST /numbers/release`). Provider satırdan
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
	return sendRequest(buildUrl(config.numbersUrl, '/numbers/release'), {
		method: 'POST',
		body: { sid: options.sid },
		timeout: options.timeout,
		signal: options.signal,
		service: 'numbers',
		labels: labelsFor('numbers.release', options),
	});
}

/**
 * Projeye ait tüm numaraları listeler (`GET /numbers/list`). Her satırda
 * `provider` alanı vardır (`twilio` / `mobile` / `herosms`).
 *
 * @param {object} [options]
 * @param {boolean} [options.sync=false] - `true` ise önce Twilio + Hero SMS ile uzlaşır (yazma yan etkisi)
 * @param {number} [options.timeout]
 * @param {AbortSignal} [options.signal]
 * @param {Record<string, any>} [options.labels]
 * @returns {Promise<any>}
 */
async function list(options = {}) {
	const params = {};
	if (options.sync) params.sync = 'true';
	return sendRequest(buildUrl(config.numbersUrl, '/numbers/list', params), {
		method: 'GET',
		timeout: options.timeout,
		signal: options.signal,
		service: 'numbers',
		labels: labelsFor('numbers.list', options),
	});
}

/**
 * Provider'ın desteklediği ülkeleri listeler
 * (`GET /providers/{provider}/countries`).
 *
 * @param {object} [options]
 * @param {string} [options.provider='herosms']
 * @returns {Promise<any>}
 */
async function countries(options = {}) {
	const provider = options.provider || 'herosms';
	return sendRequest(buildUrl(config.numbersUrl, `/providers/${provider}/countries`), {
		method: 'GET',
		timeout: options.timeout,
		signal: options.signal,
		service: 'numbers',
		labels: labelsFor('numbers.countries', options, provider),
		meta: { provider },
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
	const provider = options.provider || 'herosms';
	const params = {};
	if (options.country !== undefined) params.country = options.country;
	return sendRequest(buildUrl(config.numbersUrl, `/providers/${provider}/services`, params), {
		method: 'GET',
		timeout: options.timeout,
		signal: options.signal,
		service: 'numbers',
		labels: labelsFor('numbers.services', options, provider),
		meta: { provider },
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
	const provider = options.provider || 'herosms';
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
		meta: { provider },
	});
}

// `prices()`'ın döndürdüğü `cost`, Hero SMS'te canlı doğrulandığı üzere
// GÜVENİLİR bir "şu an satın alınabilir taban fiyat" DEĞİL — panel tarafında
// "son 1 saatin ortalama satış fiyatı" gibi geriye dönük bir istatistiğe
// benziyor ve gerçek anlık tabanın epey altında kalabiliyor (örn. `cost: 0.12`
// raporlanırken `maxPrice=0.14` ile getNumberV2 hâlâ NO_NUMBERS, gerçek taban
// `maxPrice=0.16`'da tutuyordu — bkz. git geçmişi/plan). Sabit tek bir çarpan
// bu farkı güvenilir şekilde kapatamıyor (piyasa oynaklığı öngörülemez), bu
// yüzden `cost`'tan başlayıp NO_NUMBERS aldıkça katlanarak büyüyen bir tavanla
// birkaç kez denenir (aşağıdaki rentCheapest yorumuna bkz.).
const RENT_CHEAPEST_PRICE_MULTIPLIERS = [1.2, 2, 4, 8];

function isNoNumbersError(err) {
	return typeof err?.message === 'string' && err.message.includes('NO_NUMBERS');
}

/**
 * `prices()` + `rent()` adımlarını tek çağrıda birleştirir: bir ülke+servis
 * için retail fiyat/stok bakıp stok varsa numarayı kiralar.
 *
 * `rent()`'e MUTLAKA bir `maxPrice` geçirir — Hero SMS'te bu parametre yalnızca
 * bir üst fiyat sınırı DEĞİL, aynı zamanda reseller/marketplace stoğuna erişim
 * anahtarı: `maxPrice` hiç verilmezse Hero SMS yalnızca kendi doğrudan
 * (genelde boş) stoğundan çekmeye çalışır ve `physicalCount` sıfırsa daima
 * `NO_NUMBERS` döner — stokta marketplace üzerinden onlarca numara olsa bile
 * (canlı doğrulandı: bkz. git geçmişi/plan). Ama `prices()`'ın `cost`'u da tek
 * başına GÜVENİLİR bir tavan değil (yukarıdaki `RENT_CHEAPEST_PRICE_MULTIPLIERS`
 * yorumuna bkz.) — bu yüzden ilk deneme başarısız (`NO_NUMBERS`) olursa,
 * `cost`'un katlanarak artan katlarıyla otomatik tekrar denenir. Yalnızca
 * `NO_NUMBERS` hatasında tekrar denenir; başka bir hata (NO_BALANCE, BANNED,
 * ...) olduğu gibi çağırana fırlatılır.
 *
 * @param {object} options
 * @param {string} [options.provider='herosms']
 * @param {string} options.service - herosms servis kodu (ör. 'afp' = VFS Global) (Zorunlu)
 * @param {number|string} options.country - herosms sayısal ülke id'si (Zorunlu)
 * @param {string} [options.operator] - operatör filtresi (rent()'e geçirilir)
 * @param {string} [options.phoneException] - hariç tutulacak numara önekleri (veya phone_exception)
 * @param {number} [options.timeout] - hem prices hem her rent denemesine uygulanır
 * @param {AbortSignal} [options.signal]
 * @param {Record<string, any>} [options.labels]
 * @returns {Promise<any>} rent()'in döndürdüğü ile aynı şekil (`{ success, number }`)
 */
async function rentCheapest(options = {}) {
	const provider = options.provider || 'herosms';

	// İki alt çağrı da kendi gerçek `op` etiketini taşır (numbers.prices /
	// numbers.rent) — burada yalnızca ikisini birbirine bağlayan bir iz eklenir.
	const labels = { ...options.labels, via: 'numbers.rent_cheapest' };

	const { prices: price } = await prices({
		provider,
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

	if (price.cost == null) {
		throw new ChallengeRequestError('Fiyat bilgisi bulunamadı.', {
			service: 'numbers',
			data: price,
		});
	}

	let lastErr;
	for (const multiplier of RENT_CHEAPEST_PRICE_MULTIPLIERS) {
		try {
			return await rent({
				provider,
				service: options.service,
				country: options.country,
				maxPrice: Math.round(price.cost * multiplier * 100) / 100,
				operator: options.operator,
				phoneException: options.phoneException ?? options.phone_exception,
				timeout: options.timeout,
				signal: options.signal,
				labels,
			});
		} catch (err) {
			lastErr = err;
			if (!isNoNumbersError(err)) throw err;
		}
	}
	throw lastErr;
}

module.exports = {
	wait,
	rent,
	rentCheapest,
	release,
	list,
	countries,
	services,
	prices,
};
