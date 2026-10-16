# clearance-rest/sdk

clearance.rest mikroservisleri (`captchas`, `emails`, `numbers`) ve projenin giden `webhooks` abonelikleri için resmi SDK'lar.
Bu repo iki bağımsız paket barındırır — aynı REST yüzeyini sarmalarlar, birbirine
bağımlı değildirler:

- **Node.js** — `node/`, npm paketi `@clearance-rest/sdk`
- **PHP** — `php/`, Composer paketi `clearance-rest/sdk`

---

## Ortak kavramlar

Her iki SDK da aynı servisleri, aynı auth ve timeout sözleşmesiyle sarar.

- **Servisler**: `captchas.resolve` (2captcha/capsolver/nonecap üzerinden, sağlayıcıdan
  bağımsız contract ile captcha çözümü), `emails.wait` + hesap/OAuth yönetimi, `numbers.wait` + geçici/kalıcı
  numara kiralama (Twilio, Hero SMS, mobile); numara ve e-posta hesabı **envanteri** (süzülebilir,
  cursor sayfalı liste, tekil okuma) ve projeye özel **metadata** (iyimser eşzamanlılık kontrolüyle);
  `webhooks` ile **giden webhook** abonelikleri ve imza doğrulaması.
- **Base URL**: varsayılan `https://api.clearance.rest/{captchas,emails,numbers,webhooks}`;
  `CLEARANCE_REST_{CAPTCHAS,EMAILS,NUMBERS,WEBHOOKS}_URL` ile (yerel bir Worker'a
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
  | Precondition (Request'in alt sınıfı) | Koşullu metadata güncellemesi reddedildi (HTTP 412): `ifMatch` sürümü güncel değil | `currentVersion` |

  Hepsi ortak bir taban sınıftan türer (Node: `ChallengeError`, PHP:
  `ChallengeException`) ve `service` (`captchas`/`emails`/`numbers`), `data` (ham
  yanıt gövdesi) taşır.
- **Esnek parametreler** (yalnızca Node): hem `camelCase` hem `snake_case` alan
  adlarını kabul eder. PHP tarafı named argument kullandığı için tek bir isimlendirme
  (camelCase) yeterlidir.

Her iki SDK da REST yüzeyinin aynı alt kümesini sarar: `captchas.resolve`;
`emails.wait/oauthStart/oauthResult/accounts/disconnect/listCloudflareDomains/addCloudflareAddress`; `numbers.wait/rent/
rentCheapest/release/list/countries/services/prices/availables/operators/resend/
claimToken/claimSocketUrl/downloadApkUrl`; envanter ve metadata: `numbers.search/iterate/get/
updateMetadata`, `emails.searchAccounts/iterateAccounts/getAccount/updateAccountMetadata`;
`webhooks.eventTypes/createEndpoint/listEndpoints/getEndpoint/updateEndpoint/deleteEndpoint/
rotateSecret/testEndpoint/listDeliveries/iterateDeliveries/getDelivery/retryDelivery` ve ağ
isteği yapmayan `webhooks.verifySignature/constructEvent`. Dış platformların çağırdığı webhook/
callback uçları (Twilio/Hero SMS/Gmail-Outlook push, mobile verify/me/*) istemciden çağrılmadığı
için SDK'larda yer almaz; `webhooks` servisi bunlardan farklı olarak projenin KENDİ URL'ine
yapılan giden teslimleri yönetir.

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
- **Gözlemlenebilirlik**: `INSPECTOR_URL` set edilirse SDK her isteğin yaşam döngüsünü
  `@inspector-rest/api`'ye `@inspector-rest/sdk` ile `service: clearance-rest-sdk` + `op` facet'iyle
  bildirir (istek/yanıt gövdeleri maskesiz, kırpılmadan iletilir). Servis kuralından fırlayan
  başarısız sonuçlar `phase: 'domain'` bir `error` event'i olarak görünür. Çağıran ek facet
  label'ı ekleyebilir (`options.labels` veya `with_labels(...)` — bkz. "Labels").
- **Tek mantık, her çalışma zamanı**: HTTP axios ile yapılır (adapter sırası `fetch` → `xhr` →
  `http`); aynı kod Node, Cloudflare Workers ve tarayıcıda çalışır. Tek giriş vardır, ayrı bir
  `fetch` girişi yoktur (bkz. "Cloudflare Workers ve tarayıcı").
- **Çağrı başına istemci**: `createClient({ apiKey, baseUrl, urls, timeout, adapter, observer,
  labels })` ortam değişkenine bağlı olmayan örnek üretir.

Tüm HTTP trafiği axios'tan geçer (`src/core/sender.js`): `X-Service-Timeout` + `X-API-Key`,
zorunlu istemci deadline'ı, gövde ayrıştırma, deklaratif yanıt sınıflandırması (`rules`) ve
yaşam döngüsü event'leri orada. TLS doğrulaması açıktır. Event'ler `@inspector-rest/sdk`'nın
axios adapter'ıyla üretilir; `INSPECTOR_URL` set edilmişse singleton'ların event'leri inspector'a
gönderilir, `with_labels` bağlamı da bu pakettendir. `INSPECTOR_URL` set edilmemişse inspector hiç
kurulmaz, davranış aynıdır.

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

// Projeye atanmış Cloudflare hesabının alan adları (adres eklenebilecek alan adları; hesap atanmamışsa boş)
const { domains } = await clearanceRest.emails.listCloudflareDomains();

// Cloudflare Email Routing adresini projeye ekle (alan adı projenin cloudflare hesabında tanımlı olmalı;
// adres zaten kayıtlıysa servis 409 döner) ve kaldır — `emailProvider: 'cloudflare'` yalnızca `disconnect` için geçerlidir
const { account } = await clearanceRest.emails.addCloudflareAddress({ email: 'inbox@example.com' });
await clearanceRest.emails.disconnect({ emailProvider: 'cloudflare', email: 'inbox@example.com' });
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
// Hero SMS'ten Telegram (tg) için Endonezya (6) numarası kirala
const { number } = await clearanceRest.numbers.rent({
  service: 'tg',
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
const cheapest = await clearanceRest.numbers.rentCheapest({ service: 'tg', country: 6 });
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

#### Numbers ve Emails: envanter, listeleme ve metadata

`numbers.list()` her çağrıda tüm envanteri döner. Envanterin **tek doğruluk kaynağı clearance.rest**
olacaksa kaynakları süzerek listeleyin; her öğe durumunu, provider'ını ve projenin kendi
**metadata**'sını (serbest JSON) taşır. Alan adları snake_case'tir. Tam sözleşme: numbers /
emails `API.md`.

```javascript
const { numbers, emails } = require('@clearance-rest/sdk');

// Süz + sayfala: yanıt { items, next_cursor }
const page = await numbers.search({
  status: ['ACTIVE', 'OFFLINE'],      // ACTIVE, OFFLINE, SIM_REMOVED, MOVED, RELEASED, EXPIRED, UNASSIGNED
  numberProvider: 'mobile',           // twilio | mobile | herosms
  capability: 'sms',
  metadata: { owner_id: 'org_42' },   // metadata.owner_id=org_42 (string eşitliği)
  metadataAbsent: 'owner_id',         // bu anahtarı taşımayanlar (atanmamış kaynakları bulmak için)
  limit: 50,
});

// Tüm sayfaları öğe öğe dolaş (cursor'ı SDK yönetir)
for await (const item of numbers.iterate({ status: 'ACTIVE' })) {
  console.log(item.id, item.phone_number, item.status, item.metadata);
}

// Tekil okuma: item.version metadata sürümüdür
const { item } = await numbers.get({ id: 'c1aaeac1-...' });

// Metadata: JSON Merge Patch — verilen anahtarlar birleşir, null silinir.
// ifMatch ile iyimser eşzamanlılık: iki istemci aynı kaynağı yarışarak atamaya çalışırsa biri
// ChallengePreconditionError (HTTP 412) alır.
try {
  await numbers.updateMetadata({ id: item.id, metadata: { owner_id: 'org_43' }, ifMatch: item.version });
} catch (err) {
  if (err instanceof ChallengePreconditionError) console.log('başkası değiştirdi, güncel sürüm:', err.currentVersion);
  else throw err;
}

// E-posta hesapları: tüm provider'lar (gmail, outlook, cloudflare) tek listede
const { accounts } = await emails.searchAccounts({ status: 'REAUTH_REQUIRED', emailProvider: ['gmail', 'outlook'] });
const { account } = await emails.getAccount({ email: 'kullanici@gmail.com' });
await emails.updateAccountMetadata({ email: account.email, metadata: { owner_id: 'org_42' }, ifMatch: account.version });
```

Metadata projeye özeldir: bir numara başka projeye taşınınca ya da e-posta hesabı başka projeye
atanınca yeni projede boş başlar. Mevcut `emails.accounts({ emailProvider })` provider başına
liste olarak aynen çalışır.

#### Webhooks: giden olay abonelikleri

Numara ve e-posta olaylarını (`number.status_changed`, `number.assigned`, `email_account.status_changed`,
opt-in `number.sms_received` / `email.received`, ...) polling yerine projenizin URL'ine imzalı HTTP
POST olarak alın. Teslim en az bir kez ve sırasızdır: olayı bir tetikleyici sayıp gerektiğinde
kaynağı `get` ile okuyun, tekrarı `event.id` ile ayıklayın. Olay kataloğu ve payload'lar:
`@clearance-rest/core` `API.md`, numbers / emails `API.md` "Webhook olayları".

```javascript
const { webhooks } = require('@clearance-rest/sdk');

const { endpoint } = await webhooks.createEndpoint({
  url: 'https://app.example.com/clearance/webhook',
  eventTypes: ['number.*', 'email_account.*', 'number.sms_received'], // `*` opt-in olayları kapsamaz
});
console.log(endpoint.secret); // whsec_...  yalnızca burada ve rotateSecret'ta döner

await webhooks.testEndpoint({ id: endpoint.id });          // webhook.test teslimi kuyruğa alır
for await (const d of webhooks.iterateDeliveries({ id: endpoint.id, status: 'failed' })) {
  await webhooks.retryDelivery({ id: d.id });
}
```

Alıcı tarafta **ham gövdeyi ayrıştırmadan** imzayı doğrulayın (HMAC-SHA256, 5 dakika tolerans):

```javascript
// Hono / Cloudflare Workers
app.post('/clearance/webhook', async (c) => {
  const raw = await c.req.text();
  const event = await webhooks.constructEvent(raw, c.req.raw.headers, c.env.WEBHOOK_SECRET); // geçersizse ChallengeRequestError
  if (event.type === 'number.assigned') { /* event.data.number.id ... */ }
  return c.body(null, 204);
});
```

`verifySignature(rawBody, headers, secret, { toleranceSec })` yalnızca `true`/`false` döner;
`headers` bir `Headers`, Node'un `req.headers` nesnesi ya da düz bir nesne olabilir. Web Crypto
kullandığı için Node ≥ 20, Workers ve tarayıcıda çalışır.

#### Cloudflare Workers ve tarayıcı

Aynı giriş (`@clearance-rest/sdk`) Workers ve tarayıcıda da çalışır; ek ayar ve `nodejs_compat`
bayrağı **gerekmez**. Ortam değişkeni olmayan bu çalışma zamanlarında yapılandırma `createClient`
ile istek başına verilir (Workers'ta secret'lar `env` binding'inden gelir); ortam değişkeni kullanan
singleton'lar yalnızca ortam değişkenleri varken işe yarar. Tip tanımları pakettedir (`node/types`).

```typescript
import { createClient, ChallengePreconditionError } from '@clearance-rest/sdk';

export default {
  async fetch(request: Request, env: { CLEARANCE_REST_API_KEY: string }, ctx: ExecutionContext) {
    const clearance = createClient({
      apiKey: env.CLEARANCE_REST_API_KEY,
      labels: { app: 'my-worker' },
      // İsteğe bağlı: istek yaşam döngüsü event'lerini kendi log/izleme hattınıza yollayın.
      observer: { on_settled: (e) => ctx.waitUntil(report(e)) },
    });
    const { items } = await clearance.numbers.search({ status: 'ACTIVE', metadata: { owner_id: 'org_42' } });
    return Response.json(items);
  },
};
```

`createClient` seçenekleri: `apiKey`, `baseUrl` (varsayılan `https://api.clearance.rest`), `urls`
(servis başına override), `timeout` (`X-Service-Timeout` varsayılanı, ms), `adapter` (axios adapter'ı
ya da adapter adları; varsayılan `['fetch', 'xhr', 'http']`; transport enjeksiyonu), `observer`
(`on_request`/`on_response`/`on_body`/`on_error`/`on_settled`; bir `@inspector-rest/sdk`
`create_inspector(...)` örneği de verilebilir) ve `labels`. `require('@clearance-rest/sdk')`
ortam değişkenleriyle yapılandırılan singleton'ları da verir; `createClient` orada da kullanılabilir
(`apiKey`/`baseUrl` verilmezse `CLEARANCE_REST_API_KEY` / `CLEARANCE_REST_URL`). `flush` ve
`INSPECTOR_URL` bağlantısı singleton'lar içindir; `createClient` için izleme `observer` ile verilir.
`with_labels` Node'da AsyncLocalStorage, Workers/tarayıcıda (AsyncLocalStorage yok) `with_labels`
çalıştığı sürece başlatılan isteklere uygulanan bir yığındır; kesin ayrım gereken yerde label'lar
`options.labels` ile verilir.

---

## Labels — inspector facet'leri

`INSPECTOR_URL` açıkken (ya da `createClient({ observer })` ile) her istek `@inspector-rest/api`'ye bir `labels` objesi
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

`with_labels`, `@inspector-rest/sdk`'nın `with_labels` bağlamıdır; tüketicinin aynı paketle
kurduğu bağlam (ör. `@sqaft-reverse/client` ya da axios istekleri için) SDK isteklerine de yansır ve
üst katmanda bir kez sarmalamak yeter. Label'lar ayrıca `createClient({ labels })` ve
`options.labels` ile verilebilir.

**Öncelik** (sonraki, öncekini ezer): `with_labels(...)` bağlamı → `options.labels` →
SDK'nın kendi `op`/`captcha_type`/`captcha_provider`/`email_provider`/`number_provider`/`service` label'ları. Yani çağıran `op`'u ezemez;
value'lar string'e coerce edilir, `null`/`undefined`/`''` düşer.

---

## Node.js hata hiyerarşisi

```javascript
const {
  emails,
  ChallengeError, ChallengeTimeoutError, ChallengeNoResultError, ChallengePreconditionError,
} = require('@clearance-rest/sdk');

try {
  const email = await emails.wait({ emailAccount: 'test@example.com', codeRegex: '\\d{6}', timeout: 5000 });
  use(email.code);
} catch (err) {
  if (err instanceof ChallengeTimeoutError)      handleTimeout(err.waitedMs);
  else if (err instanceof ChallengeNoResultError) handleNoCode();
  else if (err instanceof ChallengePreconditionError) reload(err.currentVersion); // metadata sürümü eski
  else if (err instanceof ChallengeError)         handleServiceError(err); // şemsiye
  else throw err;
}
```

### `resolveOutcome` — kendi domain kuralların

SDK'nın yanıt sınıflandırıcısı `resolveOutcome` adıyla export edilir. Bir yanıtı deklaratif kurallarla sınıflandırır: ilk eşleşen kural kazanır,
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
> `numbers`) bu kuralları zaten kendi istek akışı içinde çalıştırıyor; orada fırlatılan hata
> `request_id` korelasyonunu ve `phase: 'domain'` inspector event'ini otomatik alır.
> `resolveOutcome` / `stampRequestId` yalnızca bir yanıt elde edildikten sonra elle
> sınıflandırma yapan çağıranlar için var.

### `stampRequestId` — elle sınıflandırmada korelasyon damgası

Elle sınıflandırma yapan çağıranlar için: bir hataya, yanıt gövdesinden okunan korelasyon
kimliğini (`request_id`) elle iğneler — SDK'nın kendi istekleri bunu otomatik alır, bu
fonksiyon yalnızca elle sınıflandırma yapılan yol için var.

```javascript
const { stampRequestId, ChallengeProviderError } = require('@clearance-rest/sdk');

const err = stampRequestId(new ChallengeProviderError('...'), responseBody);
console.log(err.request_id); // responseBody'den okunan korelasyon kimliği (varsa)
```

### `flush` — bekleyen inspector event'lerini akıt

`INSPECTOR_URL` açıkken elde kalan event'leri gönderir; uzun ömürlü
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

- **Tek client, dört servis**: `$client->captchas`, `$client->emails`, `$client->numbers`, `$client->webhooks`.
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
  `CLEARANCE_REST_{URL,CAPTCHAS_URL,EMAILS_URL,NUMBERS_URL,WEBHOOKS_URL}` ortam değişkenlerine düşer
  (Node SDK'sıyla aynı isimler).

**Inspector** (PHP): `INSPECTOR_URL` (ve `INSPECTOR_KEY`, `INSPECTOR_MAX_BODY_BYTES`) set edilmişse ya da
`new Client(inspector: new \InspectorRest\Inspector([...]))` verilirse her isteğin yaşam
döngüsü Node SDK'sıyla aynı event'ler ve `op` / provider label'larıyla `@inspector-rest/api`'ye bildirilir
(`service: clearance-rest-sdk`). Çağrı ağacına label eklemek için `InspectorRest\Labels::with([...], fn)`,
tüm isteklere sabit label için `new Client(labels: [...])`. Event'ler Guzzle middleware'i ile değil
`Transport` içinde üretilir (enjekte edilen `httpClient`'ın handler yığınına müdahale edilemez).
`Inspector` kuyruğu process kapanırken otomatik gönderilir; `$inspector->flush()` ile elle de gönderilebilir.

**Node SDK'sından farklar** (Node'a özgü, PHP'de karşılığı yok): `signal` (iptal) parametresi,
`resolveOutcome`/`stampRequestId`/`flush` yardımcıları, `observer` ve `createClient`'ın `adapter`
enjeksiyonu. Transport enjeksiyonunun PHP karşılığı zaten vardır: `httpClient`
(`GuzzleHttp\ClientInterface`). Yeni servis metodlarının tamamı iki SDK'da eşit kapsamdadır.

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

// Projeye atanmış Cloudflare hesabının alan adları (hesap atanmamışsa boş liste)
$domains = $client->emails->listCloudflareDomains()['domains'];

// Cloudflare Email Routing adresi: alan adı projenin cloudflare hesabında tanımlı olmalı,
// adres zaten kayıtlıysa servis 409 döner. Kaldırmak için `disconnect('cloudflare', ...)`.
$account = $client->emails->addCloudflareAddress('inbox@example.com')['account'];
$client->emails->disconnect('cloudflare', 'inbox@example.com');
```

#### Numbers: `wait` / `rent` / `release` / `list`

```php
$number = $client->numbers->rent(service: 'tg', country: 6, maxPrice: 0.3, timeout: 15_000)['number'];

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

$cheapest = $client->numbers->rentCheapest(service: 'tg', country: 6); // { success, number }

$client->numbers->resend(sid: $number['sid']); // Hero SMS'ten SMS'i tekrar iste

$claim = $client->numbers->claimToken(label: 'agency-1'); // { token, expires_at, qr_payload }
// 60 sn'lik tek kullanımlık bilet alır (HTTP isteği yapar); URL API anahtarını taşımaz, tarayıcıya verilebilir
$socketUrl = $client->numbers->claimSocketUrl(label: 'agency-1'); // wss://...?mobile_claim_ticket=...
$apkUrl = $client->numbers->downloadApkUrl(); // auth gerektirmez, HTTP isteği yapmaz
```

#### Numbers ve Emails: envanter, listeleme ve metadata

`numbers->list()` her çağrıda tüm envanteri döner. Envanterin **tek doğruluk kaynağı clearance.rest**
olacaksa kaynakları süzerek listeleyin; her öğe durumunu, provider'ını ve projenin kendi **metadata**'sını
(serbest JSON) taşır. Alan adları snake_case'tir (Node SDK'sıyla aynı kapsam ve sözleşme).

```php
use ClearanceRest\Exceptions\ChallengePreconditionException;

// Süz + sayfala: yanıt ['items' => [...], 'next_cursor' => ?string]
$page = $client->numbers->search(
    status: ['ACTIVE', 'OFFLINE'],
    numberProvider: 'mobile',
    capability: 'sms',
    metadata: ['owner_id' => 'org_42'],   // metadata.owner_id=org_42 (string eşitliği)
    metadataAbsent: 'owner_id',           // bu anahtarı taşımayanlar
    limit: 50,
);

// Tüm sayfaları öğe öğe dolaş (cursor'ı SDK yönetir): Generator
foreach ($client->numbers->iterate(status: 'ACTIVE') as $item) {
    echo $item['id'], ' ', $item['phone_number'], ' ', $item['status'], PHP_EOL;
}

$item = $client->numbers->get('c1aaeac1-...')['item']; // $item['version'] metadata sürümüdür

// Metadata: JSON Merge Patch — verilen anahtarlar birleşir, null silinir. ifMatch ile iyimser
// eşzamanlılık: iki istemci aynı kaynağı yarışarak atamaya çalışırsa biri 412 alır.
try {
    $client->numbers->updateMetadata($item['id'], ['owner_id' => 'org_43'], ifMatch: $item['version']);
} catch (ChallengePreconditionException $e) {
    $current = $e->getCurrentVersion(); // başkası değiştirdi
}

// E-posta hesapları: tüm provider'lar (gmail, outlook, cloudflare) tek listede
$accounts = $client->emails->searchAccounts(status: 'REAUTH_REQUIRED', emailProvider: ['gmail', 'outlook'])['accounts'];
$account = $client->emails->getAccount('kullanici@gmail.com')['account'];
$client->emails->updateAccountMetadata($account['email'], ['owner_id' => 'org_42'], ifMatch: $account['version']);
foreach ($client->emails->iterateAccounts(status: 'CONNECTED') as $a) { /* ... */ }
```

Metadata projeye özeldir: numara başka projeye taşınınca ya da hesap başka projeye atanınca yeni projede
boş başlar. Mevcut `emails->accounts($emailProvider)` provider başına liste olarak aynen çalışır.

#### Webhooks: giden olay abonelikleri

Numara ve e-posta olaylarını polling yerine projenizin URL'ine imzalı HTTP POST olarak alın (olay kataloğu
ve payload'lar: `@clearance-rest/core` `API.md`). Teslim en az bir kez ve sırasızdır; tekrarı `event['id']` ile
ayıklayın.

```php
$endpoint = $client->webhooks->createEndpoint(
    url: 'https://app.example.com/clearance/webhook',
    eventTypes: ['number.*', 'email_account.*', 'number.sms_received'], // `*` opt-in olayları kapsamaz
)['endpoint'];
$secret = $endpoint['secret']; // whsec_...  yalnızca burada ve rotateSecret'ta döner

$client->webhooks->testEndpoint($endpoint['id']);
foreach ($client->webhooks->iterateDeliveries($endpoint['id'], status: 'failed') as $d) {
    $client->webhooks->retryDelivery($d['id']);
}
```

Alıcı tarafta **ham gövdeyi ayrıştırmadan** imzayı doğrulayın (HMAC-SHA256, 5 dakika tolerans). Doğrulama ağ
isteği yapmaz, statiktir:

```php
use ClearanceRest\Services\Webhooks;

// Laravel controller
$event = Webhooks::constructEvent($request->getContent(), $request->headers->all(), config('services.clearance_rest.webhook_secret'));
// geçersizse ChallengeRequestException; ya da yalnızca bool: Webhooks::verifySignature($raw, $headers, $secret)
if ($event['type'] === 'number.assigned') { /* $event['data']['number']['id'] ... */ }
```

### PHP hata hiyerarşisi

| Sınıf | Ne zaman | Ek getter'lar |
|---|---|---|
| `ChallengeTimeoutException` | Sunucu ya da istemci deadline'ı doldu | `getWaitedMs()`, `getJobId()` |
| `ChallengeProviderException` | Harici sağlayıcı hata döndürdü / çözemedi | `getProvider()`, `getProviderCode()` |
| `ChallengeNoResultException` | İstek başarılı ama beklenen değer yok | — |
| `ChallengeRequestException` | Ağ, HTTP 4xx/5xx, geçersiz parametre | `getStatus()` |
| `ChallengePreconditionException` (Request'in alt sınıfı) | Koşullu metadata güncellemesi reddedildi (HTTP 412): `ifMatch` sürümü güncel değil | `getCurrentVersion()` |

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
