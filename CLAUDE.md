# clearance-rest-sdk-node

**Durum:** Yayında  
**Tür:** Bağımsız kütüphane / ürün  
**Yayın:** npm (`@clearance-rest/sdk`)

clearance.rest için Node SDK'sı (npm paketi `@clearance-rest/sdk`, TypeScript strict). axios tabanlıdır ve tek mantıkla her çalışma zamanında çalışır (Node ≥ 20, Cloudflare Workers, tarayıcı). PHP SDK'sı (`clearance-rest-sdk-php`) ile aynı REST yüzeyini, aynı metod adlarını (camelCase, path'ten türetilmiş), aynı seçenekleri (`apiKey`, `baseUrl`, `headers`, `timeout`, `requestTimeout`, `graceMs`, `inspector`, `labels`) ve aynı hata sınıflarını sunar; iki SDK her zaman eşit kapsamda kalır. Müşteriye yönelik kullanım dokümanı: `README.md`.

## Komutlar

- `npm test`: `dist/`'i derler, ardından `vitest run`. Testler gerçek bir `node:http` sunucusuna ve enjekte edilen axios adapter'larına karşı çalışır; `test/runtime.test.ts` derlenmiş ESM ve CJS çıktısını `workerd` / `worker` / `browser` koşullarında ve `process` olmadan çalıştırır.
- `npm run typecheck`: `tsc --noEmit` (kaynak + testler) ve build yapılandırması (Node tipleri olmadan).
- `npm run build`: `dist/esm` ve `dist/cjs`.
- `npm run generate:types`: `src/generated/openapi.ts` dosyasını `../clearance-rest-api/openapi/api.json` belgesinden yeniden üretir (başka bir yol argüman olarak verilebilir). Üretilen dosya commit edilir; API yüzeyi değişince yenilenir.
- Entegrasyon testi (`test/integration.test.ts`): `CLEARANCE_REST_BASE_URL` ve `CLEARANCE_REST_API_KEY` verilirse yerel api'ye karşı salt okunur uçları çağırır; verilmezse atlanır.

## Yapı

- `src/http.ts`: tüm HTTP trafiği (başlıklar, süre sınırları, yanıt çözümleme, hata eşlemesi, inspector olayları). `src/errors.ts`: hata sınıfları. `src/services/*`: servis metodları. `src/types.ts`: OpenAPI'den türetilen genel tipler; metod parametreleri camelCase, yanıtlar API'deki snake_case adlarıyla. `src/webhook-signature.ts`: imza doğrulama (Web Crypto).
- `src/index.ts` ortam değişkenlerini (`CLEARANCE_REST_API_KEY`, `CLEARANCE_REST_BASE_URL`) okuyan tek dosyadır, `globalThis.process` üzerinden ve korumalı. Diğer kaynaklar `process`, `Buffer` ve `node:*` kullanmaz; `test/entries.test.ts` bunu denetler.
- Inspector bağımlılığı yoktur: `@inspector-rest/sdk` isteğe bağlı peer dependency'dir ve SDK onu import etmez; `src/inspector.ts` yapısal arayüzü tanımlar.

## Bağımlılıklar

- Yeni uç, parametre ya da yanıt alanı eklenince API belgesi yenilenir, `npm run generate:types` çalıştırılır ve `src/services/*` ile README güncellenir.
- SDK'nın dışa açık yüzeyi değişirse `clearance-rest-sdk-php` aynı metod adları ve davranışla güncellenir; tüketicileri `updeps graph` ile bulunur.
- `package.json` yayınlanacak pakettir: token'lı ya da özel git URL'si içermez. Paket npm'den kurulur (`npm install @clearance-rest/sdk`; aşağıda "Yayın").

## Yayın

- Paket npm'de yayınlanır; sürümler semver'e göre artırılır, her sürüm `CHANGELOG.md`'ye yazılır. Kırıcı değişiklik yeni bir major sürümle çıkar.
- İlk sürüm (0.0.1) npm'de henüz yok: güvenilen yayıncı yalnızca registry'deki pakete tanımlanabildiği için kullanıcının npm oturumuyla yerelde yayınlanır, ardından `npm trust github` ile güvenilen yayıncı eklenir (komutlar workspace'in `/deploy` skill'inde, "İlk kurulumda bir kez").
- Yayın `.github/workflows/publish.yml` ile yapılır (yalnızca elle: `gh workflow run publish.yml --ref main`): `package.json`'daki sürüm npm'de yoksa test + build + `npm publish`, ardından `v<sürüm>` tag'i ve GitHub Release. Kimlik doğrulama npm trusted publishing'dir (OIDC; token secret'ı yok); güvenilen yayıncı npm'de bu repo ve `publish.yml` ile tanımlıdır.
- Akış: `version` artırılır, `CHANGELOG.md`'ye girdi eklenir, commit + push, iş akışı çalıştırılır, `npm view <paket> version` ile doğrulanır. Projenin `/deploy` skill'i bunu yapar.
