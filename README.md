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

console.log(solution);
// { jobId: '...', waitedMs: 1234, solution: { text: 'abc123' }, ... }
```

### Emails: `wait`

Eşleşen bir e-posta gelene kadar bekler (`GET /get-email`).

```javascript
const email = await challenges.emails.wait({
  emailAccount: 'kullanici@domain.com',
  matchRegex: 'Doğrulama',
  codeRegex: '\\d{6}',
  timeout: 45000
});

console.log(email.code); // "123456"
console.log(email.subject); // "Doğrulama Kodunuz"
console.log(email.text);
```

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

## Hata Yönetimi

```javascript
const challenges = require('@sqaft/challenges-sdk');
const { ChallengeError, ChallengeTimeoutError } = challenges;

try {
  const result = await challenges.emails.wait({
    emailAccount: 'test@example.com',
    timeout: 5000
  });
} catch (err) {
  if (err instanceof ChallengeTimeoutError) {
    console.warn(`İstek zaman aşımına uğradı (${err.waitedMs} ms)`);
  } else if (err instanceof ChallengeError) {
    console.error(`Servis hatası (${err.service}, HTTP ${err.status}):`, err.message);
  } else {
    console.error('Bilinmeyen hata:', err);
  }
}
```
