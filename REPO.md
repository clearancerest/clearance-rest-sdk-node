# clearance-rest/sdk

**Durum:** Geliştirme aşamasında  
**Tür:** Bağımsız kütüphane / ürün

clearance.rest servisleri (captchas, emails, numbers) ve projenin giden webhook abonelikleri (webhooks) için iki bağımsız SDK:

- `node/` — npm paketi `@clearance-rest/sdk`; `fetch` tabanlıdır (Node ≥ 20, Cloudflare Workers, tarayıcı). Kök export Node girişidir (ortam değişkenli singleton'lar + `createClient`); `package.json` `exports`'ta `workerd` / `worker` / `browser` koşulları ve `./fetch` ortam değişkeni ve Node modülü kullanmayan `src/fetch.js` girişine yönlenir
- `php/` — Composer paketi `clearance-rest/sdk`

İkisi aynı REST yüzeyini, aynı auth (`X-API-Key`) ve timeout (`X-Service-Timeout`) sözleşmesiyle sarar. Birinde yapılan her değişiklik diğerine de yapılmalı; iki SDK her zaman eşit kapsamda kalmalı. Ayrıntılar: `README.md`.

## Komutlar

- `npm test` — Node SDK (`node/test`; gerçek `node:http` sunucularına ve `fetch` enjekte edilen istemcilere karşı)
- `vendor/bin/phpunit` — PHP SDK (`php/tests`)

## Bağımlılıklar

- Kullandığı: `@sqaft/reverse-client` (yalnızca Node girişi, impit'siz alt-path'ler): `./monitoring` (`INSPECTOR_URL` event gönderimi) ve `./labels` (`with_labels` bağlamı). Kurulu değilse monitoring yoktur ve `with_labels` yerel bağlam kullanır. `src/core`, `src/services`, `src/errors`, `src/fetch.js` Node'a özgü hiçbir şey import etmez (ortam değişkeni, `node:*`, `Buffer`, reverse-client); `node/test/entries.test.js` bunu denetler. Workers/tarayıcı girişine bir şey eklerken bu kural korunmalı.
- `node/types` elle yazılmış TypeScript tanımlarıdır; yeni metod, seçenek ya da yanıt alanı eklenince `common.d.ts` de güncellenmeli.

Node ve PHP SDK'ları aynı servis metodlarını sunar (envanter/metadata: `numbers.search|iterate|get|updateMetadata`, `emails.searchAccounts|iterateAccounts|getAccount|updateAccountMetadata`; `webhooks.*` ve imza doğrulaması). Yalnızca Node'a özgü olanlar: `observer`, `with_labels`, `flush`, `INSPECTOR_URL`, Workers/tarayıcı girişi (PHP'de transport enjeksiyonu `httpClient` ile zaten vardır).

SDK'nın dışa açık API'si değişirse `updeps graph` ile bulduğun tüketicilerdeki kullanımları kontrol edip güncelle.

Servislerdeki bir end-point değişikliği bu repoya yansıtıldığında `clearance-rest-docs` içindeki SDK sayfalarını (EN + TR) da güncelle.

## Proje

Bu repo **clearance.rest** projesinin bir parçasıdır. Projenin diğer repoları (bu makinede `~/workspace/clearance-rest/` altında, GitHub'da `clearancerest` organizasyonunda): `clearance-rest-core`, `-numbers`, `-emails`, `-captchas`, `-api`, `-captchas-hcaptcha`, `-console`, `-sdk`, `-docs`, `-numbers-app`, `-landing`. Güncel bağımlılık ilişkileri için `updeps graph`.
