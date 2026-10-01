# clearance-rest/sdk

clearance.rest mikroservisleri (`captchas`, `emails`, `numbers`) için resmi SDK'lar.
Bu repo iki bağımsız paket barındırır — aynı REST yüzeyini sarmalarlar, birbirine
bağımlı değildirler:

- **Node.js** — `node/`, npm paketi `@clearance-rest/sdk`
- **PHP** — `php/`, Composer paketi `clearance-rest/sdk`

---

## Ortak kavramlar

Her iki SDK da aynı üç servisi, aynı auth ve timeout sözleşmesiyle sarar.

- **Servisler**: `captchas.resolve` (2captcha/capsolver/nonecap üzerinden, sağlayıcıdan
  bağımsız contract ile captcha çözümü), `emails.wait` + hesap/OAuth yönetimi, `numbers.wait` + geçici/kalıcı
  numara kiralama (Twilio, Hero SMS, mobile).
- **Base URL**: varsayılan `https://api.clearance.rest/{captchas,emails,numbers}`;
  `CLEARANCE_REST_{CAPTCHAS,EMAILS,NUMBERS}_URL` ile (yerel bir Worker'a
  yönlendirmek için) ezilebilir.
- **Auth**: `CLEARANCE_REST_API_KEY` set edilirse her istekte `X-API-Key`
  header'ı olarak gönderilir; set edilmemişse header hiç eklenmez (servis 401 döner).
  Anahtar `cr_live_` önekli olup console.clearance.rest'te projenin detayında görünür.
- **Timeout**: her istek `X-Service-Timeout` (ms) header'ı taşır — servis bu süreyi
  aşarsa `status: 'timeout'` (captchas) / `{ success: false, error: 'timeout' }`
  (emails/numbers) ile HTTP 200 döner, SDK bunu bir `ChallengeTimeoutError`/
  `ChallengeTimeoutException`'a çevirir. İstemci tarafında da bağımsız bir üst sınır
  vardır (`timeout` + bir pay) — servis ölse ya da ağ sessizce düşse bile istek asla
  süresiz asılı kalmaz. **Otomatik retry yoktur.**
- **Hata hiyerarşisi** — her başarısız sonuç tipli bir hata fırlatır, belirsiz bir
  dönüş değeri (`null`, boş kod) asla vermez:

  | Sınıf | Ne zaman | Ek alanlar |
  |---|---|---|
  | Timeout | Sunucu ya da istemci deadline'ı doldu, beklenen şey hiç gelmedi | `waitedMs`, `jobId` |
  | Provider | Harici sağlayıcı (2captcha/capsolver/nonecap) hata döndürdü / çözemedi | `provider`, `providerCode` (sağlayıcının `error.code`'u) |
  | NoResult | İstek başarılı ama beklenen değer yok (kod çıkmadı / token yok) | — |
  | Request | Ağ, HTTP 4xx/5xx (captchas'ta contract ihlali: eksik/tanımsız alan, desteklenmeyen tip/sağlayıcı), geçersiz parametre, çağıran iptali | `status` |

  Hepsi ortak bir taban sınıftan türer (Node: `ChallengeError`, PHP:
  `ChallengeException`) ve `service` (`captchas`/`emails`/`numbers`), `data` (ham
  yanıt gövdesi) taşır.
- **Esnek parametreler** (yalnızca Node): hem `camelCase` hem `snake_case` alan
  adlarını kabul eder. PHP tarafı named argument kullandığı için tek bir isimlendirme
  (camelCase) yeterlidir.

Her iki SDK da REST yüzeyinin aynı alt kümesini sarar: `captchas.resolve`;
`emails.wait/oauthStart/oauthResult/accounts/disconnect`; `numbers.wait/rent/
rentCheapest/release/list/countries/services/prices/availables/operators/resend/
claimToken/claimSocketUrl/downloadApkUrl`. Webhook/callback uçları (Twilio/Hero SMS/
Gmail-Outlook push, mobile verify/me/*) istemciden çağrılmadığı için SDK'larda yer
almaz.

---

## Node.js SDK

### Kurulum

```bash
npm install @clearance-rest/sdk
```

### Özellikler

- **Doğrudan Kullanım**: Sınıf başlatmaya (`new`) gerek kalmadan doğrudan servis metotlarına erişim.
- **Kesin deadline**: `X-Service-Timeout` header'ı (sunucu tarafı) + zorunlu istemci-tarafı
  `AbortSignal` (`timeout + 15sn`). Sunucu ölse ya da ağ sessizce düşse bile istek asla
  süresiz asılı kalmaz — `ChallengeTimeoutError` fırlatılır, otomatik retry yapılmaz.
- **İptal**: her metod opsiyonel bir `signal` (AbortSignal) alır.
- **Gözlemlenebilirlik**: `INSPECTOR_URL` set edilirse motor her isteği
  `@sqaft/reverse-inspector`'a `service: clearance-rest-sdk` + `op` facet'iyle bildirir
  (istek/yanıt gövdeleri maskesiz, kırpılmadan iletilir). Başarısız sonuçlar tek
  `settled(error)` + `phase: 'domain'` event'i olarak görünür. Çağıran ek facet
  label'ı ekleyebilir (`options.labels` veya `with_labels(...)` — bkz. "Labels").

Tüm HTTP trafiği `@sqaft/reverse-client`'ın motorundan geçer: bağlantı havuzu, gövde
parse, deklaratif yanıt sınıflandırması (`rules`) ve — `INSPECTOR_URL` set edilmişse —
`@sqaft/reverse-inspector` monitoring'i buradan gelir. Motor `impit` (native binary)
kullanır; `INSPECTOR_URL` set edilmemişse monitoring hiç kurulmaz, davranış aynıdır.

### Kullanım

```javascript
const clearanceRest = require('@clearance-rest/sdk');
```

#### Captchas: `resolve`

Captcha isteği gönderir ve sağlayıcı çözümü döndürene kadar bekler (`POST /resolve`). İstek
**sağlayıcıdan bağımsızdır**: `captchaType` ve tipe özel alanlar (camelCase; gövdeye
`snake_case` gider) verilir. `captchaProvider` opsiyoneldir — verilmezse projenin o tip için
console'da seçtiği varsayılan provider, o da yoksa otomatik seçim kullanılır. Tipler ve alanlar:
captchas `API.md`.

```javascript
const solution = await clearanceRest.captchas.resolve({
  captchaType: 'turnstile',
  websiteUrl: 'https://target.example/login',
  websiteKey: '0x4AAAAAAA...',
  captchaProvider: 'capsolver', // opsiyonel: o tip için varsayılanı (projenin, yoksa global) ezer
  timeout: 30000 // 30 saniye
});

console.log(solution.value); // token (ya da image_to_text'te text); yapısal çözümlerde null
console.log(solution);       // { jobId, waitedMs, captcha_type, captcha_provider, status: 'solved', solution: { token, user_agent } }
```

`solution.value` yalnızca `solution.token ?? solution.text` verir; yapısal çözümlerde
(`geetest_v3`/`geetest_v4`, cookie üreten `datadome`/`aws_waf`/`cloudflare_challenge`,
`coordinates`) `solution.solution`'ı doğrudan okuyun (`solution.solution.cookies`, ...).

Başarısız her sonuçta tipli bir hata **fırlatır** (aşağıya bkz.): süre dolarsa
`ChallengeTimeoutError`, sağlayıcı çözemezse `ChallengeProviderError`, yanıtta
`solution` yoksa `ChallengeNoResultError`, contract ihlalinde (HTTP 400) `ChallengeRequestError`.

#### Emails: `wait`

Eşleşen bir e-posta gelene kadar bekler (`GET /get-email`).

```javascript
const email = await clearanceRest.emails.wait({
  emailAccount: 'kullanici@domain.com',
  matchRegex: 'Doğrulama',
  codeRegex: '\\d{6}',
  timeout: 45000
});

console.log(email.code); // "123456" — DÖNERSE her zaman dolu (bkz. requireCode)
console.log(email.subject); // "Doğrulama Kodunuz"
console.log(email.text);
```

`code_regex` verildiyse ve eşleşen e-postadan kod çıkarılamazsa `ChallengeNoResultError`
fırlatılır — sessizce `{ code: null }` DÖNMEZ. Sadece e-posta gövdesi lazımsa ve kod
opsiyonelse `requireCode: false` geç.

#### Emails: hesap / OAuth yönetimi

```javascript
// Gmail/Outlook bağlama akışını başlat — dönen URL'e kullanıcı yönlendirilir
const { authorize_url } = await clearanceRest.emails.oauthStart({
  emailProvider: 'gmail',
  returnUrl: 'https://panel.example/callback',
  clientState: 'opak-durum-degeri',
});

// Callback sonrası tek kullanımlık token'ı teyit et
const result = await clearanceRest.emails.oauthResult({ emailProvider: 'gmail', token });

// Bu projeye bağlı hesapları listele
const { accounts } = await clearanceRest.emails.accounts({ emailProvider: 'gmail' });

// Bir hesabın bağlantısını kes (zaten bağlı değilse servis 404 döner)
await clearanceRest.emails.disconnect({ emailProvider: 'gmail', email: 'a@b.com' });
```

#### Numbers / SMS: `wait`

Belirli bir telefon numarasına SMS gelene kadar bekler (`GET /sms/wait`).

```javascript
const sms = await clearanceRest.numbers.wait({
  number: '+905321112233',
  timestamp: Date.now(),
  sender: '+15559998888', // Opsiyonel
  codeRegex: '\\d{6}',    // Opsiyonel: SMS içinden 6 haneli kodu çıkarır
  timeout: 30000
});

console.log(sms.code); // "123456"
console.log(sms.body); // "Kodunuz 123456"
```

#### Numbers: `rent` / `release` / `list`

Geçici numara kiralama (Hero SMS) ve serbest bırakma. `rent` varsayılan olarak
`numberProvider: 'herosms'` kullanır.

```javascript
// Hero SMS'ten VFS Global (afp) için Endonezya (6) numarası kirala
const { number } = await clearanceRest.numbers.rent({
  service: 'afp',
  country: 6,
  maxPrice: 0.3,     // Opsiyonel
  operator: 'telkomsel', // Opsiyonel
  timeout: 15000,
});
console.log(number.phoneNumber, number.expiresAt);

// SMS'i bekle (yukarıdaki wait ile aynı)
const sms = await clearanceRest.numbers.wait({ number: number.phoneNumber, codeRegex: '\\d{4,6}', timeout: 120000 });

// İş bitince serbest bırak (SMS geldiyse tamamlanır, gelmediyse iptal + iade)
await clearanceRest.numbers.release({ sid: number.sid });

// Projenin tüm numaraları (her satırda `number_provider` alanı)
const { numbers } = await clearanceRest.numbers.list({ sync: true });
```

`quantity > 1` verilirse yanıt her zaman `{ numbers: [{ success, number|error }] }` dizisidir.

Twilio için: `rent({ numberProvider: 'twilio', phoneNumbers: ['+14155550100'] })`, kiralanabilir
numaraları görmek için `availables({ country: 'US', sms: true })`.

#### Numbers: referans veri — `countries` / `services` / `prices` / `operators`

```javascript
const { countries } = await clearanceRest.numbers.countries();            // numberProvider: 'herosms'
const { services }  = await clearanceRest.numbers.services({ country: 6 });
const { prices }    = await clearanceRest.numbers.prices({ country: 6, service: 'afp' });
const { operators } = await clearanceRest.numbers.operators({ country: 6 });
// prices: { country, service, cost, count, physicalCount } — numara DEĞİL, retail fiyat/stok

// prices() + rent() adımlarını tek çağrıda birleştirir: retail fiyatla tek bir
// numara kiralar.
const cheapest = await clearanceRest.numbers.rentCheapest({ service: 'afp', country: 6 });
// cheapest: rent()'le aynı şekil -> { success, number }. Stokta numara yoksa
// (prices().count === 0) rent() hiç çağrılmadan ChallengeRequestError fırlatır.
```

#### Numbers: Hero SMS'i tekrar tetikleme, mobile eşleştirme

```javascript
await clearanceRest.numbers.resend({ sid: number.sid }); // Hero SMS'ten SMS'i tekrar iste

// Mobil cihaz (SIM Bridge) eşleştirme — 30sn'lik tek kullanımlık token
const { token, qr_payload } = await clearanceRest.numbers.claimToken({ label: 'agency-1' });

// Canlı/otomatik yenilenen karşılığı: sunucu tarafında X-API-Key ile 60 sn'lik tek kullanımlık
// bilet alır; dönen wss://...?mobile_claim_ticket=... URL'i API anahtarını taşımaz, tarayıcıya verilebilir
const socketUrl = await clearanceRest.numbers.claimSocketUrl({ label: 'agency-1' });

const apkUrl = clearanceRest.numbers.downloadApkUrl(); // auth gerektirmez, HTTP isteği yapmaz
```

---

## Labels — inspector facet'leri (yalnızca Node)

`INSPECTOR_URL` açıkken her istek `@sqaft/reverse-inspector`'a bir `labels` objesi
(key→value map) taşır — UI'da facet filtrelemenin temeli. SDK her isteğe kendi
`op`'unu (`captchas.resolve` / `emails.wait` / `numbers.wait` / `numbers.rent` /
`numbers.release` / `numbers.list` / `numbers.{countries,services,prices}`),
captcha'da (`captcha_type`, verildiyse `captcha_provider`), emails'in (`email_provider`) ve numbers'ın (`number_provider`) provider'lı çağrılarında ayrıca ilgili provider label'ını basar.

Çağıran taraf **ek label** ekleyebilir (ör. hangi hesap / mission için çözüldüğü) —
böylece inspector'da `account_id` ile filtreleyince challenge istekleri de sonuçlara
girer. İki yol var:

**1. Çağrı bazlı — `options.labels`:**

```javascript
await clearanceRest.captchas.resolve({
  captchaType: 'turnstile',
  websiteUrl: '...',
  websiteKey: '...',
  labels: { account_id: 'acc_123', mission_code: 'deu' },
});
```

**2. Bağlam bazlı — `with_labels(...)`** (`AsyncLocalStorage`; `fn` içindeki tüm SDK
çağrılarına uygulanır, iç içe kullanılabilir):

```javascript
const { with_labels, captchas, emails } = require('@clearance-rest/sdk');

await with_labels({ account_id: 'acc_123', mission_code: 'deu' }, async () => {
  await captchas.resolve({ captchaType: 'turnstile', websiteUrl: '...', websiteKey: '...' });
  await emails.wait({ emailAccount: 'x@y.com', codeRegex: '\\d{6}' });
});
```

`with_labels` `@sqaft/reverse-client`'tan olduğu gibi geçirilir; aynı bağlam motorun
diğer client'larıyla (ör. tüketici tarafının kendi istekleri) da paylaşıldığı için
üst katmanda bir kez sarmalamak yeter.

**Öncelik** (sonraki, öncekini ezer): `with_labels(...)` bağlamı → `options.labels` →
SDK'nın kendi `op`/`captcha_type`/`captcha_provider`/`email_provider`/`number_provider`/`service` label'ları. Yani çağıran `op`'u ezemez;
value'lar string'e coerce edilir, `null`/`undefined`/`''` düşer.

---

## Node.js hata hiyerarşisi

```javascript
const {
  emails,
  ChallengeError, ChallengeTimeoutError, ChallengeNoResultError,
} = require('@clearance-rest/sdk');

try {
  const email = await emails.wait({ emailAccount: 'test@example.com', codeRegex: '\\d{6}', timeout: 5000 });
  use(email.code);
} catch (err) {
  if (err instanceof ChallengeTimeoutError)      handleTimeout(err.waitedMs);
  else if (err instanceof ChallengeNoResultError) handleNoCode();
  else if (err instanceof ChallengeError)         handleServiceError(err); // şemsiye
  else throw err;
}
```

### `resolveOutcome` — kendi domain kuralların

`@sqaft/reverse-client`'ın `resolve_outcome`'u SDK'dan `resolveOutcome` adıyla da export
edilir. Bir yanıtı deklaratif kurallarla sınıflandırır: ilk eşleşen kural kazanır,
`[ matchFn, ErrorClass | 'etiket' ]`. Sınıf → `new Class(data)` fırlatılır; herhangi bir
etiket eşleşirse gövde (`data`) döner. Hiçbiri eşleşmezse `ChallengeError`.

```javascript
const { resolveOutcome, ChallengeProviderError } = require('@clearance-rest/sdk');

const body = resolveOutcome(response, [
  [ r => r.status === 'BLOCKED', ChallengeProviderError ],
  [ () => true, 'ok' ],
]);
```

> **Not:** her kural `[ match, ErrorClass | 'tag' ]` şeklindedir — `match` bir `(data) =>
> boolean`, ikinci eleman ya fırlatılacak bir `ErrorClass` ya da eşleşince gövdeyi
> (`data`) döndürecek bir string etikettir. SDK'nın kendi servisleri (`captchas`/`emails`/
> `numbers`) bu kuralları zaten `sendRequest(url, { rules })` ile **motor içinde**
> çalıştırıyor; motor içinde çalışınca fırlatılan hata `request_id` korelasyonunu ve
> `phase: 'domain'` inspector event'ini otomatik alır. `resolveOutcome` / `stampRequestId`
> yalnızca motor dışından (bir yanıt elde edildikten sonra) elle sınıflandırma yapan
> çağıranlar için var.

### `stampRequestId` — motor dışı korelasyon damgası

Motor dışında elle sınıflandırma yapan çağıranlar için: bir hataya, yanıt gövdesinden
okunan korelasyon kimliğini (`request_id`) elle iğneler — motor içinde çalışan istekler
bunu otomatik alır, bu fonksiyon yalnızca elle sınıflandırma yapılan yol için var.

```javascript
const { stampRequestId, ChallengeProviderError } = require('@clearance-rest/sdk');

const err = stampRequestId(new ChallengeProviderError('...'), responseBody);
console.log(err.request_id); // responseBody'den okunan korelasyon kimliği (varsa)
```

### `flush` — bekleyen inspector event'lerini akıt

`INSPECTOR_URL` açıkken elde kalan monitoring event'lerini gönderir; uzun ömürlü
process'ler kapanışta çağırabilir. `INSPECTOR_URL` set edilmemişse no-op.

```javascript
const { flush } = require('@clearance-rest/sdk');

await flush();
```

---

## PHP SDK

### Kurulum

Composer, `clearance-rest/sdk`'yı Packagist'te bulamaz — bu repoyu bir VCS reposu
olarak tanıtman gerekir:

```json
{
  "repositories": [
    { "type": "vcs", "url": "https://github.com/clearancerest/clearance-rest-sdk.git" }
  ],
  "require": {
    "clearance-rest/sdk": "^3.1"
  }
}
```

Repo private olduğu için GitHub erişimi tanımlaman gerekir:

```bash
composer config github-oauth.github.com <token>
composer require clearance-rest/sdk:^3.1
```

### Özellikler

- **Tek client, üç servis**: `$client->captchas`, `$client->emails`, `$client->numbers`.
- **Kesin deadline**: `X-Service-Timeout` header'ı + Guzzle `timeout`/`connect_timeout`
  (`timeout + graceMs`). Sunucu ölse ya da ağ sessizce düşse bile istek asla süresiz
  asılı kalmaz — `ChallengeTimeoutException` fırlatılır, otomatik retry yapılmaz.
- **Enjekte edilebilir HTTP client**: `Client`'a herhangi bir `GuzzleHttp\ClientInterface`
  verilebilir. Testlerde gerçek ağ isteği atmadan sahte yanıt döndürmek için Guzzle'ın
  kendi `MockHandler`'ını enjekte et (bkz. aşağıdaki "Testler" bölümü) — Laravel'in
  `Http::fake()`'i yalnızca `Http::get()/post()` gibi kendi metotlarından geçen istekleri
  yakalar, `Client`'a enjekte edilen ham bir Guzzle client'ı (ör. `Http::buildClient()`
  ile üretilse bile) YAKALAMAZ.
- **Env override**: parametre verilmezse `CLEARANCE_REST_API_KEY` ve
  `CLEARANCE_REST_{URL,CAPTCHAS_URL,EMAILS_URL,NUMBERS_URL}` ortam değişkenlerine düşer
  (Node SDK'sıyla aynı isimler).

**Node SDK'sından farklar** (Node/`@sqaft/reverse-client`'a özgü, PHP'de karşılığı yok):
`signal` (iptal) parametresi, `labels`/`with_labels` (inspector facet'leri),
`INSPECTOR_URL` monitoring'i, `resolveOutcome`/`stampRequestId`/`flush` yardımcıları.
Bunların hiçbiri PHP tarafında Laravel/Guzzle ekosisteminde karşılığı olmayan,
tamamen Node runtime'ına özgü altyapı olduğu için taşınmadı.

### Kullanım

```php
use ClearanceRest\Client;

$client = new Client(apiKey: 'cr_live_...');
// ya da: env CLEARANCE_REST_API_KEY set edilmişse hiç parametre vermeden
// $client = new Client();
```

#### Captchas: `resolve`

```php
$solution = $client->captchas->resolve(
    captchaType: 'turnstile',
    params: [ 'websiteUrl' => 'https://target.example/login', 'websiteKey' => '0x4AAAAAAA...' ],
    captchaProvider: 'capsolver', // opsiyonel: o tip için varsayılanı (projenin, yoksa global) ezer
    timeout: 30_000,
);

echo \ClearanceRest\Services\Captchas::solutionValue($solution); // token (image_to_text'te text); yapısal çözümlerde null
// $solution = [ 'jobId' => ..., 'captcha_type' => 'turnstile', 'captcha_provider' => 'capsolver', 'status' => 'solved', 'solution' => [ 'token' => ... ] ]
```

`params` tipe özel contract alanlarıdır (camelCase ya da snake_case; bkz. captchas `API.md`).
`solutionValue` yalnızca `solution.token ?? solution.text` verir; yapısal çözümlerde
(`geetest_*`, cookie üreten tipler, `coordinates`) `$solution['solution']`'ı doğrudan okuyun.

Başarısız her sonuçta tipli bir exception **fırlatır**: süre dolarsa
`ChallengeTimeoutException`, sağlayıcı çözemezse `ChallengeProviderException`, yanıtta
`solution` yoksa `ChallengeNoResultException`, contract ihlalinde (HTTP 400)
`ChallengeRequestException`.

#### Emails: `wait` ve hesap/OAuth yönetimi

```php
$email = $client->emails->wait(
    emailAccount: 'kullanici@domain.com',
    matchRegex: 'Doğrulama',
    codeRegex: '\d{6}',
    timeout: 45_000,
);
echo $email['code'];

// Gmail/Outlook bağlama akışı
$authorizeUrl = $client->emails->oauthStart('gmail', 'https://panel.example/callback', 'opak-durum-degeri')['authorize_url'];
$result = $client->emails->oauthResult('gmail', $token);
$accounts = $client->emails->accounts('gmail')['accounts'];

try {
    $client->emails->disconnect('gmail', 'a@b.com');
} catch (\ClearanceRest\Exceptions\ChallengeRequestException $e) {
    if ($e->getStatus() !== 404) throw $e; // 404 = zaten bağlı değildi, idempotent kabul et
}
```

#### Numbers: `wait` / `rent` / `release` / `list`

```php
$number = $client->numbers->rent(service: 'afp', country: 6, maxPrice: 0.3, timeout: 15_000)['number'];

$sms = $client->numbers->wait(number: $number['phoneNumber'], codeRegex: '\d{4,6}', timeout: 120_000);

$client->numbers->release(sid: $number['sid']);

$numbers = $client->numbers->list(sync: true)['numbers'];

// Twilio
$client->numbers->rent(numberProvider: 'twilio', phoneNumbers: ['+14155550100']);
$client->numbers->availables(country: 'US', sms: true);
```

#### Numbers: referans veri + Hero SMS/mobile

```php
$countries = $client->numbers->countries()['countries'];               // numberProvider: 'herosms'
$services  = $client->numbers->services(country: 6)['services'];
$prices    = $client->numbers->prices(country: 6, service: 'afp')['prices'];
$operators = $client->numbers->operators(country: 6)['operators'];

$cheapest = $client->numbers->rentCheapest(service: 'afp', country: 6); // { success, number }

$client->numbers->resend(sid: $number['sid']); // Hero SMS'ten SMS'i tekrar iste

$claim = $client->numbers->claimToken(label: 'agency-1'); // { token, expires_at, qr_payload }
// 60 sn'lik tek kullanımlık bilet alır (HTTP isteği yapar); URL API anahtarını taşımaz, tarayıcıya verilebilir
$socketUrl = $client->numbers->claimSocketUrl(label: 'agency-1'); // wss://...?mobile_claim_ticket=...
$apkUrl = $client->numbers->downloadApkUrl(); // auth gerektirmez, HTTP isteği yapmaz
```

### PHP hata hiyerarşisi

| Sınıf | Ne zaman | Ek getter'lar |
|---|---|---|
| `ChallengeTimeoutException` | Sunucu ya da istemci deadline'ı doldu | `getWaitedMs()`, `getJobId()` |
| `ChallengeProviderException` | Harici sağlayıcı hata döndürdü / çözemedi | `getProvider()`, `getProviderCode()` |
| `ChallengeNoResultException` | İstek başarılı ama beklenen değer yok | — |
| `ChallengeRequestException` | Ağ, HTTP 4xx/5xx, geçersiz parametre | `getStatus()` |

Hepsi `ClearanceRest\Exceptions\ChallengeException`'dan türer; `getService()` ve
`getData()` (ham yanıt gövdesi) her sınıfta ortaktır.

```php
use ClearanceRest\Exceptions\{ChallengeException, ChallengeTimeoutException, ChallengeNoResultException};

try {
    $email = $client->emails->wait(emailAccount: 'test@example.com', codeRegex: '\d{6}', timeout: 5_000);
    use($email['code']);
} catch (ChallengeTimeoutException $e) {
    handleTimeout($e->getWaitedMs());
} catch (ChallengeNoResultException $e) {
    handleNoCode();
} catch (ChallengeException $e) {
    handleServiceError($e); // şemsiye
}
```

### Testler

```bash
composer install
composer test    # vendor/bin/phpunit
```

`php/tests` gerçek ağ isteği atmaz — Guzzle `MockHandler` ile `Client`'a enjekte
edilen sahte bir HTTP client kullanır.

Bu SDK'yı kullanan bir uygulamanın (ör. Laravel) kendi testlerinde de aynı desen
izlenmeli — `Http::fake()` DEĞİL, çünkü o yalnızca Laravel'in kendi `Http::get()/
post()` çağrılarını yakalar, `Client`'a enjekte edilen ham Guzzle client'ını görmez:

```php
use ClearanceRest\Client;
use GuzzleHttp\Client as GuzzleClient;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Psr7\Response;

$mock = new MockHandler([
    new Response(200, [], json_encode(['success' => true, 'prices' => [/* ... */]])),
    new Response(200, [], json_encode(['success' => true, 'number' => [/* ... */]])),
]);

$client = new Client(
    apiKey: 'test-key',
    httpClient: new GuzzleClient(['handler' => HandlerStack::create($mock)]),
);

// Laravel'de: `$this->app->instance(Client::class, $client);` ile container'a bağla,
// AppServiceProvider'daki gerçek `bind` çözümlemesini test sırasında ezer.
```

`MockHandler` istekleri sıraya konuldukları KATI sırayla tüketir (URL eşleştirmesi
yapmaz) — bir test senaryosunun hangi sırayla hangi uç noktalara gideceğini bilmek
gerekir.

---

## Geliştirme

```bash
npm install && npm test   # Node testleri (node/test)
composer install && composer test   # PHP testleri (php/tests)
```
