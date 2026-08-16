# sqaft-challenges-sdk

`sqaft` organizasyonunun challenge servisleri (`sqaft-challenges-captchas`,
`sqaft-challenges-emails`, `sqaft-challenges-numbers`, ve bağımsız
`sqaft-challenges-captchas-hcaptcha` mikroservisi) için genel amaçlı, projeden
bağımsız bir Node.js istemcisi.

Bu paket **hiçbir Visa Slots'a özgü şey içermez** — sitekey'ler, hedef site
URL'leri, e-posta gönderici adresleri, OTP regex'leri gibi tüketiciye özgü
değerler burada değil, çağıran tarafın kendi kodunda yaşar (bkz.
`visa-slots-vfs`'teki kullanım — `configs.js` + çağrı noktalarında). SDK
yalnızca üç servisin HTTP yüzeyini saran, hiçbir domain varsayımı taşımayan
bir transport katmanıdır.

`visa-slots-vfs/src/challenges/`'in genel kullanım için `sqaft` organizasyonuna
taşınmış hali — `hash/` alt modülü (VFS'in kendi RSA/AES şifreleme mantığı)
hariç, o VFS'e özgü olduğu için `visa-slots-vfs`'te kaldı.

## Kurulum

Paket npm registry'sinde yayınlanmıyor; git bağımlılığı olarak kurulur:

```json
{
	"dependencies": {
		"@sqaft/challenges-sdk": "git+https://github.com/sqaft/sqaft-challenges-sdk.git"
	}
}
```

`node >= 20` gerektirir. Tek runtime bağımlılığı `axios`'tur.

## Hızlı başlangıç

```js
const { create_client } = require('@sqaft/challenges-sdk');

const challenges = create_client({
	numbers: { project_key: 'visa-slots-web' },
});

const token = await challenges.captchas.solve_turnstile({
	website_url: 'https://example.com/login',
	website_key: '0x4AAAAAABhlz7...',
});

const email = await challenges.emails.get_email({
	email_account: 'test@example.com',
	code_regex: '\\d{6}',
	timeout_ms: 90000,
});

const sms = await challenges.numbers.sms_wait({
	number: '+905321112233',
	timestamp: Date.now(),
	code_regex: '\\d{6}',
});
```

## Mimari

- **Transport axios'tur** (`impit`/`patchright` DEĞİL) — bu servisler kendi
  altyapımız, bot-tespiti/TLS-fingerprinting kaygısı taşımaz. `sdk.captchas.solve_cloudflare`
  bunun tek istisnasıdır: Cloudflare korumalı bir sayfanın HTML'ini SDK
  kendisi çekmez, çağıran taraftan ister (bkz. aşağıdaki not).
- Her servis (`captchas`, `hcaptcha`, `emails`, `numbers`) bağımsız bir axios
  instance'ı üzerinden çalışır; `base_url`'i verilmeyen bir servis `sdk`
  üzerinde hiç bulunmaz (`sdk.hcaptcha` varsayılan olarak yoktur — bkz.
  `create_client` referansı).
- **Uzun-poll uçlar** (`captchas.resolve` ailesi, `emails.get_email`,
  `numbers.sms_wait`) `X-Service-Timeout` header'ıyla sınırlanır; süre
  dolduğunda istisna fırlatmaz, **`null` döner**. Servisin kendi
  400/403/409/429/502 gövdeleri `ServiceError`'a, sağlayıcının (capsolver/
  2captcha/nonecap) başarısız-ama-HTTP-200 yanıtları `ProviderError`'a çevrilir
  (bkz. `errors` referansı).
- Geçici ağ hataları (bağlantı hiç kurulamadı/koptu) en fazla 2 kez, lineer
  artan bir bekleme ile otomatik retry edilir; servisin kendi döndürdüğü
  hata gövdeleri retry edilmez.
- **Keep-alive bağlantı havuzu bilerek kullanılmaz** — bu SDK hem uzun ömürlü
  servislerde hem kısa ömürlü script'lerde (ör. bir cron job, bir CLI test
  koşucusu) kullanılıyor; keep-alive'lı bir soket havuzu, sessizce process'i
  açık tutan bir sürpriz olur. Kendi uzun ömürlü servisinizde bağlantı
  havuzlaması istiyorsanız kendi axios/http.Agent kurulumunuzu SDK'nin
  önüne/yanına ekleyebilirsiniz.

### ⚠️ `captchas.solve_cloudflare` sayfa HTML'ini kendisi çekmez

Cloudflare'ın tam sayfa interaktif challenge'ını (`AntiCloudflareTask`) çözmek
için hedef sayfanın HTML'i, User-Agent'ı ve (varsa) proxy'si gerekir. Bu SDK
axios kullanır ve axios'un Cloudflare karşısında güvenilir bir TLS/JA3
impersonation'ı yoktur — sayfayı axios ile çekmek muhtemelen zaten
challenge'a takılmış, hatalı bir HTML üretir. Bu yüzden `html`/`user_agent`
**zorunlu parametrelerdir**; sayfayı gerçek bir tarayıcı parmak izi taşıyan
kendi HTTP client'ınızla (impit, patchright, ...) siz çekip buraya verin.

## API referansı

Her fonksiyonun tam imzası, örnekleri ve hata tabloları için bkz.
[API.md](./API.md). Alttaki HTTP uçlarının kendi sözleşmeleri için servislerin
kendi `API.md`'lerine bakın:
[sqaft-challenges-captchas](https://github.com/sqaft/sqaft-challenges-captchas/blob/main/API.md),
[sqaft-challenges-captchas-hcaptcha](https://github.com/sqaft/sqaft-challenges-captchas-hcaptcha/blob/main/API.md),
[sqaft-challenges-emails](https://github.com/sqaft/sqaft-challenges-emails/blob/main/API.md),
[sqaft-challenges-numbers](https://github.com/sqaft/sqaft-challenges-numbers/blob/main/API.md).

## Kapsam dışı (bilinçli)

- Sağlayıcı/cihaz tarafından çağrılan webhook'lar (`POST /callback/:jobId`,
  `POST /callbacks/mobile/sms`, `POST /gmail/push`, `POST /callbacks/twilio/sms`)
  — SDK bir istemci, bir sunucu değil.
- `GET /providers/mobile/claim/socket` (WebSocket) — SDK'nin transport'u
  axios/HTTP'dir; `numbers.mobile.claim.socket_url()` yalnızca bağlanılacak
  `wss://` URL'ini üretir, WebSocket istemcisini taşımaz.

## Test

```bash
npm test
```

`node --test` ile, gerçek ağa çıkmayan yerel bir HTTP stub sunucusuna karşı
çalışır (bkz. `test/helpers/stub_server.js`).
