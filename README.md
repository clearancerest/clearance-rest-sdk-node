# @sqaft/challenges-sdk

Sqaft Challenges mikroservisleri (`captchas`, `emails`, `numbers`) için hafif, sade JavaScript SDK'sı.

Yalnızca **resolve** ve **wait** operasyonlarına odaklanır ve yerleşik `fetch` API'sini kullanır.

Tek bağımlılık: `@sqaft/reverse-client` — ondan da yalnızca `/monitoring` alt-path'i
(saf `fetch`, impit native binary GEREKTİRMEZ). `INSPECTOR_URL` set edilmemişse monitoring
hiç kurulmaz.

---

## Özellikler

- **Doğrudan Kullanım**: Sınıf başlatmaya (`new`) gerek kalmadan doğrudan servis metotlarına erişim.
- **Kesin deadline**: `X-Service-Timeout` header'ı (sunucu tarafı) + zorunlu istemci-tarafı
  `AbortSignal` (`timeout + 15sn`). Sunucu ölse ya da ağ sessizce düşse bile istek asla
  süresiz asılı kalmaz — `ChallengeTimeoutError` fırlatılır, otomatik retry yapılmaz.
- **İptal**: her metod opsiyonel bir `signal` (AbortSignal) alır.
- **Gözlemlenebilirlik**: `INSPECTOR_URL` set edilirse her istek `@sqaft/reverse-inspector`'a
  `service: sqaft-challenges-sdk` + `op` facet'iyle bildirilir (OTP kodu / captcha token'ı /
  base64 görüntü maskelenir).
- **Env override**: `CHALLENGES_{CAPTCHAS,EMAILS,NUMBERS}_URL` ile yerel Worker'a yönlendirme.
- **Auth**: `CHALLENGES_PROJECT_KEY` set edilirse `X-Project-Key` header'ı eklenir.
- **Esnek Parametreler**: Hem `camelCase` hem de `snake_case` alan adlarını destekler.

---

## Kurulum

```bash
npm install @sqaft/challenges-sdk
```

---

## Kullanım

```javascript
const challenges = require('@sqaft/challenges-sdk');
```

### Captchas: `resolve`

Captcha task'ı gönderir ve sağlayıcı çözümü döndürene kadar bekler (`POST /resolve`).

```javascript
const solution = await challenges.captchas.resolve({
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
const email = await challenges.emails.wait({
  emailAccount: 'kullanici@domain.com',
  matchRegex: 'Doğrulama',
  codeRegex: '\\d{6}',
  timeout: 45000
});

console.log(email.code); // "123456" — DÖNERSE her zaman dolu (bkz. requireCode)
console.log(email.subject); // "Doğrulama Kodunuz"
console.log(email.text);
```

`code_regex` verildiyse ve eşleşen e-postadan kod çıkarılamazsa
`ChallengeNoResultError` fırlatılır (artık sessizce `{ code: null }` DÖNMEZ).
Sadece e-posta gövdesi lazımsa ve kod opsiyonelse `requireCode: false` geç.

### Numbers / SMS: `wait`

Belirli bir telefon numarasına SMS gelene kadar bekler (`GET /sms/wait`).

```javascript
const sms = await challenges.numbers.wait({
  number: '+905321112233',
  timestamp: Date.now(),
  sender: '+15559998888', // Opsiyonel
  codeRegex: '\\d{6}',    // Opsiyonel: SMS içinden 6 haneli kodu çıkarır
  timeout: 30000
});

console.log(sms.code); // "123456"
console.log(sms.body); // "Kodunuz 123456"
```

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
} = require('@sqaft/challenges-sdk');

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

VFS'in `resolve_outcome` deseni SDK'dan da export edilir. Bir yanıtı deklaratif
kurallarla sınıflandırıp tipli hata fırlatır ya da bir değer döndürür:

```javascript
const { resolveOutcome } = require('@sqaft/challenges-sdk');

// [ matchFn, 'ok' | (data) => Error | (data) => value ] — ilk eşleşen kazanır
const token = resolveOutcome(response, [
  [ r => r.status === 'BLOCKED', r => new AccountBlockedError(r) ],
  [ r => r.token,               r => r.token ],
  [ () => true,                 r => new UnexpectedResponseError(r) ],
]);
```

Fırlatılan hataya, yanıt gövdesindeki korelasyon damgasından `request_id` otomatik
taşınır (`stampRequestId` de ayrıca export edilir).
