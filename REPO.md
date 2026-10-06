# clearance-rest/sdk

**Durum:** Geliştirme aşamasında  
**Tür:** Bağımsız kütüphane / ürün

clearance.rest servisleri (captchas, emails, numbers) ve projenin giden webhook abonelikleri (webhooks) için iki bağımsız SDK:

- `node/` — npm paketi `@clearance-rest/sdk`; axios tabanlıdır ve tek mantıkla her çalışma zamanında çalışır (Node ≥ 20, Cloudflare Workers, tarayıcı). Tek giriş vardır (ortam değişkenli singleton'lar + `createClient`)
- `php/` — Composer paketi `clearance-rest/sdk`

İkisi aynı REST yüzeyini, aynı auth (`X-API-Key`) ve timeout (`X-Service-Timeout`) sözleşmesiyle sarar. Birinde yapılan her değişiklik diğerine de yapılmalı; iki SDK her zaman eşit kapsamda kalmalı. Ayrıntılar: `README.md`.

## Komutlar

- `npm test` — Node SDK (`node/test`; gerçek `node:http` sunucularına ve `adapter` enjekte edilen istemcilere karşı)
- `vendor/bin/phpunit` — PHP SDK (`php/tests`)

## Bağımlılıklar

- Kullandığı: `@sqaft/inspector-sdk` (Node: `create_inspector`, `with_labels` ve `@sqaft/inspector-sdk/axios` adapter'ı; PHP: `Sqaft\InspectorSdk\Inspector` ve `Labels`) ve axios (Node). `src/core`, `src/services`, `src/errors`, `src/outcome.js` Node'a özgü hiçbir şey kullanmaz (`process`, `node:*`, `Buffer`); `node/test/entries.test.js` bunu denetler, `node/test/runtimes.test.js` `workerd` / `worker` / `browser` koşullarında gerçek istek atar. Ortam değişkeni yalnızca `src/index.js` ve `src/inspector.js`'te `typeof process` korumasıyla okunur. Bu kural korunmalı.
- PHP `composer.json` `sqaft/inspector-sdk`'yı VCS repository ile alır; Composer yalnızca kök paketin `repositories` alanını okuduğu için bu SDK'yı kullanan projeler (ör. `visa-slots-web`) aynı repository satırını kendi `composer.json`'larına eklemelidir.
- `node/types` elle yazılmış TypeScript tanımlarıdır; yeni metod, seçenek ya da yanıt alanı eklenince `common.d.ts` de güncellenmeli.

Node ve PHP SDK'ları aynı servis metodlarını, aynı inspector event'lerini ve `op` / provider label'larını sunar (envanter/metadata: `numbers.search|iterate|get|updateMetadata`, `emails.searchAccounts|iterateAccounts|getAccount|updateAccountMetadata`; `webhooks.*` ve imza doğrulaması; `INSPECTOR_URL` / `INSPECTOR_KEY`). Yalnızca Node'a özgü olanlar: `observer`, `flush`, `resolveOutcome` ve `adapter` enjeksiyonu (PHP'de transport enjeksiyonu `httpClient` ile vardır).

SDK'nın dışa açık API'si değişirse `updeps graph` ile bulduğun tüketicilerdeki kullanımları kontrol edip güncelle.

Servislerdeki bir end-point değişikliği bu repoya yansıtıldığında `clearance-rest-docs` içindeki SDK sayfalarını da güncelle.

## Proje

Bu repo **clearance.rest** projesinin bir parçasıdır. Projenin diğer repoları (bu makinede `~/workspace/clearance-rest/` altında, GitHub'da `clearancerest` organizasyonunda): `clearance-rest-core`, `-numbers`, `-emails`, `-captchas`, `-api`, `-captchas-hcaptcha`, `-console`, `-sdk`, `-docs`, `-numbers-app`, `-landing`. Güncel bağımlılık ilişkileri için `updeps graph`.
