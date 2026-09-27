# @clearance-rest/sdk

clearance.rest mikroservisleri (`captchas`, `emails`, `numbers`) için hafif, sade JavaScript SDK'sı.

Öncelikli olarak **resolve** ve **wait** operasyonlarına odaklanır; `numbers` ayrıca
geçici numara kiralama (`rent`/`release`/`list` + referans veri) sağlar.

Tüm HTTP trafiği `@sqaft/reverse-client`'ın motorundan geçer: bağlantı havuzu, gövde
parse, deklaratif yanıt sınıflandırması (`rules`) ve — `INSPECTOR_URL` set edilmişse —
`@sqaft/reverse-inspector` monitoring'i buradan gelir. Motor `impit` (native binary)
kullanır; `INSPECTOR_URL` set edilmemişse monitoring hiç kurulmaz, davranış aynıdır.

---

## Özellikler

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
- **Env override**: `CLEARANCE_REST_{CAPTCHAS,EMAILS,NUMBERS}_URL` ile yerel Worker'a yönlendirme.
- **Auth**: `CLEARANCE_REST_PROJECT_KEY` set edilirse `X-Project-Key` header'ı eklenir.
- **Esnek Parametreler**: Hem `camelCase` hem de `snake_case` alan adlarını destekler.

---

## Kurulum

```bash
npm install @clearance-rest/sdk
```

---

## Kullanım

```javascript
const clearanceRest = require('@clearance-rest/sdk');
```

### Captchas: `resolve`

Captcha task'ı gönderir ve sağlayıcı çözümü döndürene kadar bekler (`POST /resolve`).

```javascript
const solution = await clearanceRest.captchas.resolve({
  provider: 'capsolver',
  task: {
    type: 'ImageToTextTask',
    body: '<base64-image>'
  },
  timeout: 30000 // 30 saniye
});

console.log(solution.value); // sağlayıcıdan bağımsız normalize token/metin ("abc123")
console.log(solution);       // ham: { jobId, waitedMs, solution: { text: 'abc123' }, ... }
```

Başarısız her sonuçta tipli bir hata **fırlatır** (aşağıya bkz.): süre dolarsa
`ChallengeTimeoutError`, sağlayıcı çözemezse `ChallengeProviderError`, yanıtta token
yoksa `ChallengeNoResultError`. Dönerse `solution.value` her zaman doludur.

### Emails: `wait`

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

### Numbers / SMS: `wait`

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

### Numbers: `rent` / `release` / `list`

Geçici numara kiralama (Hero SMS) ve serbest bırakma. `rent` varsayılan olarak
`provider: 'herosms'` kullanır.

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

// Projenin tüm numaraları (her satırda `provider` alanı)
const { numbers } = await clearanceRest.numbers.list({ sync: true });
```

`quantity > 1` verilirse yanıt her zaman `{ numbers: [{ success, number|error }] }` dizisidir.

### Numbers: referans veri — `countries` / `services` / `prices`

```javascript
const { countries } = await clearanceRest.numbers.countries();            // provider: 'herosms'
const { services }  = await clearanceRest.numbers.services({ country: 6 });
const { prices }    = await clearanceRest.numbers.prices({ country: 6, service: 'afp' });
// prices: { country, service, cost, count, physicalCount } — numara DEĞİL, retail fiyat/stok

// prices() + rent() adımlarını tek çağrıda birleştirir: retail fiyatla tek bir
// numara kiralar.
const cheapest = await clearanceRest.numbers.rentCheapest({ service: 'afp', country: 6 });
// cheapest: rent()'le aynı şekil -> { success, number }. Stokta numara yoksa
// (prices().count === 0) rent() hiç çağrılmadan ChallengeRequestError fırlatır.
```

---

## Labels — inspector facet'leri

`INSPECTOR_URL` açıkken her istek `@sqaft/reverse-inspector`'a bir `labels` objesi
(key→value map) taşır — UI'da facet filtrelemenin temeli. SDK her isteğe kendi
`op`'unu (`captchas.resolve` / `emails.wait` / `numbers.wait` / `numbers.rent` /
`numbers.release` / `numbers.list` / `numbers.{countries,services,prices}`),
captcha'da ve numbers'ın provider'lı çağrılarında ayrıca `provider`'ı basar.

Çağıran taraf **ek label** ekleyebilir (ör. hangi hesap / mission için çözüldüğü) —
böylece inspector'da `account_id` ile filtreleyince challenge istekleri de sonuçlara
girer. İki yol var:

**1. Çağrı bazlı — `options.labels`:**

```javascript
await clearanceRest.captchas.resolve({
  provider: 'capsolver',
  task: { /* ... */ },
  labels: { account_id: 'acc_123', mission_code: 'deu' },
});
```

**2. Bağlam bazlı — `with_labels(...)`** (`AsyncLocalStorage`; `fn` içindeki tüm SDK
çağrılarına uygulanır, iç içe kullanılabilir):

```javascript
const { with_labels, captchas, emails } = require('@clearance-rest/sdk');

await with_labels({ account_id: 'acc_123', mission_code: 'deu' }, async () => {
  await captchas.resolve({ task: { /* ... */ } });
  await emails.wait({ emailAccount: 'x@y.com', codeRegex: '\\d{6}' });
});
```

`with_labels` `@sqaft/reverse-client`'tan olduğu gibi geçirilir; aynı bağlam motorun
diğer client'larıyla (ör. tüketici tarafının kendi istekleri) da paylaşıldığı için
üst katmanda bir kez sarmalamak yeter.

**Öncelik** (sonraki, öncekini ezer): `with_labels(...)` bağlamı → `options.labels` →
SDK'nın kendi `op`/`provider`/`service` label'ları. Yani çağıran `op`'u ezemez;
value'lar string'e coerce edilir, `null`/`undefined`/`''` düşer.

---

## Hata hiyerarşisi

Her `resolve` / `wait` çağrısı, başarılı olmayan **her** sonuçta bir hata fırlatır —
belirsiz bir dönüş değeri (`null`, `{ code: null }`, `{ error, status }`) asla vermez.
Hepsi `ChallengeError`'dan türer:

| Sınıf | Ne zaman | Ek alanlar |
|---|---|---|
| `ChallengeTimeoutError` | Sunucu ya da istemci deadline'ı doldu, beklenen şey hiç gelmedi | `waitedMs`, `jobId` |
| `ChallengeProviderError` | Harici sağlayıcı (2captcha/capsolver/nonecap) hata döndürdü / çözemedi | `provider`, `providerCode` |
| `ChallengeNoResultError` | İstek başarılı ama beklenen değer yok (kod çıkmadı / token yok) | — |
| `ChallengeRequestError` | Ağ, HTTP 4xx/5xx, geçersiz parametre, çağıran iptali | `status` |

Her hata `.service` (`captchas`/`emails`/`numbers`), `.data` (ham yanıt) ve — inspector
monitoring açıksa — `.request_id` taşır.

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

## `resolveOutcome` — kendi domain kuralların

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
