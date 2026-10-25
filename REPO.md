# clearance-rest-sdk-node

**Durum:** Geliştirme aşamasında  
**Tür:** Bağımsız kütüphane / ürün

clearance.rest için Node SDK'sı (npm paketi `@clearance-rest/sdk`). axios tabanlıdır ve tek mantıkla her çalışma zamanında çalışır (Node ≥ 20, Cloudflare Workers, tarayıcı). PHP SDK'sı (`clearance-rest-sdk-php`) ile aynı REST yüzeyini, aynı auth (`X-API-Key`) ve timeout (`X-Service-Timeout`) sözleşmesini sunar; iki SDK her zaman eşit kapsamda kalır. Ayrıntılar: `README.md`.

## Komutlar

- `npm test`

## Bağımlılıklar

- `src/core`, `src/services`, `src/errors`, `src/outcome.js` Node'a özgü hiçbir şey kullanmaz (`process`, `node:*`, `Buffer`); `node/test/entries.test.js` bunu denetler, `node/test/runtimes.test.js` `workerd` / `worker` / `browser` koşullarında gerçek istek atar.
- `node/types` elle yazılmış TypeScript tanımlarıdır; yeni metod, seçenek ya da yanıt alanı eklenince `common.d.ts` de güncellenmeli.
- SDK'nın dışa açık API'si değişirse `clearance-rest-sdk-php` ve `clearance-rest-docs` içindeki SDK sayfaları da güncellenir; tüketicileri `updeps graph` ile bulunur.
