# clearance-rest/sdk

**Durum:** Geliştirme aşamasında  
**Tür:** Bağımsız kütüphane / ürün

clearance.rest servisleri (captchas, emails, numbers) için iki bağımsız SDK:

- `node/` — npm paketi `@clearance-rest/sdk` (`@sqaft/reverse-client` kullanır)
- `php/` — Composer paketi `clearance-rest/sdk`

İkisi aynı REST yüzeyini, aynı auth (`X-API-Key`) ve timeout (`X-Service-Timeout`) sözleşmesiyle sarar. Birinde yapılan her değişiklik diğerine de yapılmalı; iki SDK her zaman eşit kapsamda kalmalı. Ayrıntılar: `README.md`.

## Komutlar

- `npm test` — Node SDK
- `vendor/bin/phpunit` — PHP SDK (`php/tests`)

## Bağımlılıklar

- Kullandığı: `@sqaft/reverse-client` (Node)

SDK'nın dışa açık API'si değişirse `updeps graph` ile bulduğun tüketicilerdeki kullanımları kontrol edip güncelle.

Servislerdeki bir end-point değişikliği bu repoya yansıtıldığında `clearance-rest-docs` içindeki SDK sayfalarını (EN + TR) da güncelle.

## Proje

Bu repo **clearance.rest** projesinin bir parçasıdır. Projenin diğer repoları (bu makinede `~/workspace/clearance-rest/` altında, GitHub'da `clearancerest` organizasyonunda): `clearance-rest-core`, `-numbers`, `-emails`, `-captchas`, `-api`, `-captchas-hcaptcha`, `-console`, `-sdk`, `-docs`, `-numbers-app`. Güncel bağımlılık ilişkileri için `updeps graph`.
