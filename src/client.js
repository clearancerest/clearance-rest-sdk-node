// SDK'nın tüm HTTP trafiği buradan geçer. `@sqaft/reverse-client`'ın motoru kullanılır:
// bağlantı havuzu, gövde parse, retry policy alt yapısı ve — `INSPECTOR_URL` set edilmişse —
// inspector monitoring HEPSİ motordan gelir. (Eski `src/monitoring.js` paralel observer'ı
// kaldırıldı; artık `create_client({ monitoring })` doğal yolu kullanılıyor.)

const { create_client } = require('@sqaft/reverse-client');
const { ServiceTimeoutError, HttpError, OperationFailedError, NumberExpiredError } = require('./errors/rule-errors');

// Her çağrının kendi `rules`'unun BAŞINA eklenir (motorun prepend semantiği). Transport
// düzeyi sınıflandırma — HTTP status'e ihtiyaç var, motor `meta.status` veriyor. Terminal
// 'ok' / catch-all'ı servis kuralları veriyor, bu yüzden burada catch-all YOK.
//
// NUMBER_EXPIRED kuralı HttpError'dan ÖNCE gelmeli: Worker bunu 409 ile döner,
// generic HttpError kuralı (status >= 300) onu yutardı ve çağıran "süresi doldu"
// ile "geçici HTTP hatası"nı ayıramazdı.
const TRANSPORT_RULES = [
	[ (b) => b && typeof b === 'object' && b.error === 'timeout', ServiceTimeoutError ],
	[ (b) => b && typeof b === 'object' && b.code === 'NUMBER_EXPIRED', NumberExpiredError ],
	[ (b, m) => m.status != null && (m.status < 200 || m.status >= 300), HttpError ],
	[ (b) => b && typeof b === 'object' && b.success === false, OperationFailedError ],
];

let _client;

function getClient() {
	if (_client) return _client;

	const server_url = process.env.INSPECTOR_URL;

	_client = create_client({
		rules: TRANSPORT_RULES,
		identify: () => ({}),
		// INSPECTOR_URL yoksa monitoring hiç kurulmaz — davranış birebir aynı.
		monitoring: server_url
			? {
				server_url,
				server_key: process.env.INSPECTOR_KEY,
				service: 'sqaft-challenges-sdk',
				labels: { env: process.env.NODE_ENV || 'dev' },
			}
			: undefined,
	});

	return _client;
}

// Elde kalan monitoring event'lerini gönderir (eski `flush` API'si). Uzun ömürlü
// process'ler kapanışta çağırabilir; monitoring transport'u zaten unref'li timer +
// circuit breaker ile kendi başına akıtıyor, bu yalnızca temiz kapanış içindir.
async function flush() {
	try {
		await _client?.dispose();
	} catch {
		// yok say
	}
	_client = undefined;
}

module.exports = { getClient, flush };
