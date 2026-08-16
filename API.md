# sqaft-challenges-sdk — API Referansı

Üç fonksiyon, üçü de tek bir parametre objesi alır, servisin ham JSON
yanıtını aynen döner. Yorumlama yok: `success:false`, `error:"timeout"`,
`errorId`, `solution.token` gibi alanları okumak çağıran tarafın işidir —
bkz. ilgili servisin kendi API.md'si.

## `captchas.resolve({ provider = 'capsolver', task, timeout_ms })`

`POST /resolve` — bkz. [sqaft-challenges-captchas/API.md](https://github.com/sqaft/sqaft-challenges-captchas/blob/main/API.md).

```js
await challenges.captchas.resolve({
	provider: 'capsolver',
	task: { type: 'AntiTurnstileTaskProxyLess', websiteURL, websiteKey },
	timeout_ms: 120000,
});
```

`timeout_ms` verilirse `X-Service-Timeout` header'ı olarak gönderilir;
verilmezse servis sınırsız bekler.

## `emails.wait({ email_account, email_sender, timestamp, match_regex, code_regex, timeout_ms })`

`GET /get-email` — bkz. [sqaft-challenges-emails/API.md](https://github.com/sqaft/sqaft-challenges-emails/blob/main/API.md).

```js
await challenges.emails.wait({
	email_account: 'test@example.com',
	email_sender: 'donotreply@example.com',
	timestamp: Date.now(),
	match_regex: 'doğrulama',
	code_regex: '\\d{6}',
	timeout_ms: 90000,
});
```

Tüm parametreler opsiyoneldir; `undefined` olanlar query string'e hiç eklenmez.

## `numbers.wait({ number, timestamp, sender, match_regex, code_regex, timeout_ms })`

`GET /sms/wait` — bkz. [sqaft-challenges-numbers/API.md](https://github.com/sqaft/sqaft-challenges-numbers/blob/main/API.md).

```js
await challenges.numbers.wait({
	number: '+905321112233',
	timestamp: Date.now(),
	code_regex: '\\d{4,8}',
});
```

`number` E.164 formatında olmalı; `timestamp` zorunludur (servis tarafında).
