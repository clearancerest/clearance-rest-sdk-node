# sqaft-challenges-sdk — API Referansı

Tüm fonksiyonlar `async`, tek bir named-options objesi alır ve bir `Promise`
döner. Aksi belirtilmedikçe: uzun-poll fonksiyonlarda süre dolarsa `null`
döner (istisna fırlatmaz); servisin kendi hata gövdeleri `ServiceError`,
sağlayıcının (capsolver/2captcha/nonecap) HTTP-200-ama-başarısız yanıtları
`ProviderError` fırlatır.

## `create_client(options?)`

```js
const { create_client } = require('@sqaft/challenges-sdk');

const sdk = create_client({
	captchas: { base_url: 'https://captchas.challenges.sqaft.com' },   // varsayılan
	hcaptcha: { base_url: undefined },                                  // varsayılanı yok, verilmezse sdk.hcaptcha oluşmaz
	emails:   { base_url: 'https://emails.challenges.sqaft.com', admin_key: undefined },
	numbers:  { base_url: 'https://numbers.challenges.sqaft.com', project_key: undefined },
});
```

`base_url`'i olan (varsayılan ya da verilen) her servis `sdk` üzerinde
bulunur; `hcaptcha` varsayılan bir `base_url`'e sahip değildir (bağımsız
mikroservis, tek bir public adresi yok) — verilmezse `sdk.hcaptcha`
`undefined` kalır.

---

## `sdk.captchas`

### `resolve({ provider = 'capsolver', task, timeout_ms })`
Ham geçiş — `sqaft-challenges-captchas`'ın `POST /resolve`'una doğrudan
erişim. `{ jobId, waitedMs, ...sağlayıcının_ham_yanıtı }` döner, hiçbir
normalizasyon yapmaz. Burada olmayan bir provider/task kombinasyonu
(`nonecap` ham task'ı gibi) için kullanın.

### `solve_turnstile({ website_url, website_key, timeout_ms = 120000 })`
capsolver `AntiTurnstileTaskProxyLess`. → `string | null` (token).

### `solve_cloudflare({ website_url, user_agent, html, proxy, timeout_ms = 120000 })`
capsolver `AntiCloudflareTask`. **`html` ve `user_agent` zorunludur** — bkz.
README § sayfa HTML'ini kendisi çekmez. → `{ token, cookies, user_agent } | null`.
`cookies`, capsolver'ın `{name: value}` map'inden `"a=b; c=d"` header
string'ine normalize edilir.

### `solve_hcaptcha({ page_url, sitekey, timeout_ms = 120000 })`
`nonecap-browser` provider'ı (captchas servisinin, hCaptcha mikroservisine
yönlendirmesi), her zaman `harness: true` ile. → `string | null` (token).

### `solve_image({ body, timeout_ms = 120000 })`
2captcha `ImageToTextTask` — base64 bir görseli OCR ile çözer. → `string | null` (kod).

### `health()`
`GET /health` → `"ok"`.

---

## `sdk.hcaptcha`

Bağımsız NoneCap tarayıcı mikroservisine (`sqaft-challenges-captchas-hcaptcha`)
doğrudan bağlanır — `captchas.solve_hcaptcha`'nın aksine `harness: false`
(varsayılan, hedef sayfaya gerçekten gidip sitekey'i widget'tan okur),
`api_key`, `proxy` gibi ek kontrollere erişim verir.

### `resolve({ url, harness = false, sitekey, api_key, proxy, timeout_ms = 180000 })`
`harness: true` iken `sitekey` zorunludur. → `{ jobId, waitedMs, status, token }`
(timeout'ta `status: 'timeout'`, hata fırlatmaz).

### `health()`

---

## `sdk.emails`

### `get_email({ email_account, email_sender, timestamp, match_regex, code_regex, timeout_ms = 90000 })`
Eşleşen bir e-posta gelene kadar bekler. `match_regex` filtre, `code_regex`
kod çıkarma — bağımsızdır. → e-postanın tüm alanları
(`code, messageId, date, to, from, subject, text, html, headers, attachments`)
ya da timeout'ta `null`.

### `get_attachment({ key })`
`get_email()`'in `attachments[].full_url`'inin son parçasını alır, ham
dosya içeriğini `Buffer` olarak döner.

### `health()`

### `sdk.emails.gmail`

`admin_key`, `create_client({ emails: { admin_key } })` ile bir kez verilir;
her fonksiyon `{ admin_key }` ile çağrı bazında override edebilir.

- `oauth_start_url({ return_url, client_state })` — **HTTP çağrısı yapmaz**,
  panelin admin kullanıcıyı yönlendireceği URL'i üretir.
- `oauth_result({ token, admin_key })` — `/gmail/oauth/callback`'in ürettiği
  tek kullanımlık token'ı sunucu-sunucu teyit eder.
- `accounts({ admin_key })` — bağlı Gmail hesaplarının listesi.
- `disconnect_account({ email, admin_key })`.

---

## `sdk.numbers`

`create_client({ numbers: { project_key } })` ile verilen `project_key`,
X-Project-Key gerektiren uçlara (`list`, `release`, `twilio.*`,
`mobile.claim.rest`) otomatik eklenir; `sms_wait`, `trigger_twilio_sync` ve
`mobile`'ın `verify_*`/`me.*` uçları bunu gerektirmez (bkz. servisin API.md'si
§ Proje İzolasyonu / § Numara Kimliği).

### `sms_wait({ number, timestamp, sender, match_regex, code_regex, timeout_ms = 180000 })`
`number` E.164, `timestamp` zorunludur. → SMS'in alanları
(`code, from, to, body, messageSid, receivedAt`) ya da timeout'ta `null`.

### `list({ sync })`
Bu projeye atanmış TÜM numaraları döner (`status: "ACTIVE"` olan kullanılabilir).
`sync: true` önce Twilio ile uzlaştırır.

### `release({ sid })`

### `health()` / `trigger_twilio_sync()`
`trigger_twilio_sync` → `POST /callbacks/twilio/sync` (auth'suz, kritik yol —
bkz. servisin API.md'si § Notlar).

### `sdk.numbers.twilio`
- `countries()`
- `availables({ country, sms, mms, voice, type })`
- `rent({ phone_number })` ya da `rent({ phone_numbers: [...] })`

### `sdk.numbers.mobile`
- `verify_start({ phone_number })` — auth yok, rate-limited.
- `verify_confirm({ verification_id, code, sms_body, carrier_name })` — `code`/`sms_body`'den biri zorunlu.
- `me.data({ number_secret })`
- `me.assign({ token, number_secret })`
- `me.unassign({ number_secret })`
- `me.heartbeat({ number_secret, present = true, carrier_name })`
- `claim.rest({ label, preview })` — X-Project-Key ister, 30sn TTL'li tek kullanımlık token/QR üretir.
- `claim.socket_url({ label })` — **HTTP çağrısı yapmaz**, `wss://.../providers/mobile/claim/socket?project_key=...` üretir (bkz. README § Kapsam dışı).
- `download_apk_url()` — **HTTP çağrısı yapmaz**, doğrudan indirme URL'i üretir.

---

## `sdk.errors`

- `ChallengeError` — ortak taban.
- `ServiceError extends ChallengeError` — `{ service, status, body }`. Servisin kendisi hata döndürdü (400/403/409/429/502).
- `ProviderError extends ChallengeError` — `{ provider, code }`. Servis HTTP 200 döndü ama sarmaladığı sağlayıcı başarısız oldu.

```js
const { errors } = require('@sqaft/challenges-sdk');

try {
	await sdk.captchas.solve_turnstile({ website_url, website_key });
} catch(err) {
	if(err instanceof errors.ServiceError) { /* ör. 400 geçersiz istek */ }
	if(err instanceof errors.ProviderError) { /* ör. capsolver bakiyesi bitti */ }
}
```

---

## `sdk.utils`

Servis istemcilerinin kendi içinde kullandığı, tüketiciye de faydalı olan
küçük yardımcılar:

- `normalize_cookies(cookies)` — `{name: value}` map'ini `"a=b; c=d"` header string'ine çevirir.
- `build_e164_number({ dial_code, local_number })` — E.164'e çevirir, yetersiz girdide `null`.
- `escape_regex(text)` — bir string'i `match_regex`/`code_regex` içinde literal aranacak şekilde kaçışlar.
- `first_code(promises)` — birden fazla kanaldan (ör. e-posta OTP + SMS OTP) aynı anda beklenen bir kodu yarıştırır: ilk null-olmayan sonucu, hepsi boşsa `{ code: null, error: son_hata }` döner.
