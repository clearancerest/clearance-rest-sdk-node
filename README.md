# sqaft-challenges-sdk

`sqaft` organizasyonunun challenge servisleri (`sqaft-challenges-captchas`,
`sqaft-challenges-emails`, `sqaft-challenges-numbers`) için genel amaçlı,
projeden bağımsız bir Node.js istemcisi.

Bu paket **hiçbir Visa Slots'a özgü şey içermez ve hiçbir yorumlama yapmaz** —
sitekey, hedef URL, e-posta gönderici adresi gibi değerler tüketiciden gelir;
`provider`/`errorId`/timeout gibi servise özgü sözleşmeler de tüketici
tarafından okunur. SDK yalnızca 3 servisin gerçek HTTP uçlarını 1:1 saran,
config/init adımı gerektirmeyen ince bir transport katmanıdır — [visa-slots-api](https://github.com/visaslotsio/visa-slots-api)
ile aynı felsefe: her endpoint için tek bir dosya, tek bir method, paylaşılan
hiçbir "request helper" yok.

## Kurulum

```json
{
	"dependencies": {
		"@sqaft/challenges-sdk": "git+https://github.com/sqaft/sqaft-challenges-sdk.git"
	}
}
```

Sıfır runtime bağımlılığı — Node'un global `fetch()`'i kullanılıyor (`node >= 20`).

## Kullanım

Config/init adımı yok — `require()` edip direkt çağırın:

```js
const challenges = require('@sqaft/challenges-sdk');

const solution = await challenges.captchas.resolve({
	provider: 'capsolver',
	task: {
		type: 'AntiCloudflareTask',
		websiteURL: website_url,
		proxy,
		userAgent: user_agent,
		html,
	},
	timeout_ms: 120000,
});

const email = await challenges.emails.wait({
	email_account: 'test@example.com',
	code_regex: '\\d{6}',
	timeout_ms: 90000,
});

const sms = await challenges.numbers.wait({
	number: '+905321112233',
	timestamp: Date.now(),
	code_regex: '\\d{6}',
});
```

Her fonksiyon tek bir parametre objesi alır, servisin ham JSON yanıtını
(varsa `response.json()`) aynen döner. `provider`'a özgü task şekli, hata
sözleşmesi (`errorId`, `success:false`, timeout'ta `{error:"timeout"}` gibi)
tamamen servisin kendi API.md'sinde belgelidir — SDK bunları yorumlamaz.

## API

Bkz. [API.md](./API.md).

## Base URL override

Her servisin base URL'i bir env değişkeniyle override edilebilir (yerel
geliştirme / `wrangler dev` için):

| Servis | Env değişkeni | Varsayılan |
|---|---|---|
| captchas | `SQAFT_CAPTCHAS_BASE_URL` | `https://captchas.challenges.sqaft.com` |
| emails | `SQAFT_EMAILS_BASE_URL` | `https://emails.challenges.sqaft.com` |
| numbers | `SQAFT_NUMBERS_BASE_URL` | `https://numbers.challenges.sqaft.com` |

## Kapsam

Bu SDK bilerek yalnızca üç servisin fiilen kullanılan "bekleyen" uçlarını
kapsar: `captchas.resolve` (`POST /resolve`), `emails.wait` (`GET /get-email`),
`numbers.wait` (`GET /sms/wait`). Servislerin `API.md`'lerindeki diğer uçlar
(numara/Twilio/mobile yönetimi, Gmail entegrasyonu, health check'ler, webhook'lar)
şimdilik dahil edilmedi — ihtiyaç olduğunda aynı desenle (1 dosya, 1 method,
paylaşılan plumbing yok) eklenebilir.
