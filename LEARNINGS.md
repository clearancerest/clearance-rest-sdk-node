# LEARNINGS

## 2026-10-03 — `@sqaft/reverse-client` motoru (impit) Cloudflare Workers'ta yüklenemez
Motorun `require('impit')` çağrısı native bir NAPI ikilisine bağlanır; workerd `.node` dosyası yükleyemez ve `nodejs_compat` bunu çözmez (Wrangler paketlerken `No loader is configured for ".node" files` ile durur, çalışma anında ise impit "non-standard runtime" hatası verir). Bu yüzden Node SDK'nın HTTP katmanı `fetch` tabanlı kendi gönderici koduna (`src/core/sender.js`) taşındı; reverse-client yalnızca impit'siz alt-path'lerle (`./monitoring`, `./labels`) kullanılıyor.

## 2026-10-03 — Eski motor her isteği TLS doğrulaması kapalı atıyordu
reverse-client `create_client` impit'i `ignoreTlsErrors: true` ile kuruyor; SDK'nın tüm istekleri bu yüzden sertifika doğrulamadan gidiyordu. `fetch` tabanlı gönderici Node'un varsayılan TLS doğrulamasını kullanır. Aynı değişiklikle motorun varsayılan XHR başlıkları (`Accept-Language: tr-TR`, `Sec-Fetch-*`) da artık gönderilmiyor; inspector event'lerinde başka fark yok.

## 2026-10-03 — Inspector label bağlamı için reverse-client'ın `./labels` alt-path'i gerekti
`with_labels` bağlamı bir AsyncLocalStorage'dır; tüketicinin kendi reverse-client kopyasıyla paylaşıldığı için tüketicinin facade etiketleri SDK isteklerinin event'lerine düşüyordu. Motoru bırakınca bu bağlamı okumak için `current_labels`'a ihtiyaç vardı ve kök export'ta yoktu; impit'e dokunmayan `@sqaft/reverse-client/labels` eklendi. Bağlamın paylaşılması için SDK ile tüketicinin aynı paket kopyasını görmesi gerekir.

## 2026-10-03 — `package.json` `exports` koşulları tek import yolunu hem Node'a hem Workers'a servis eder
`"."` altında `workerd` / `worker` / `browser` koşullarını `src/fetch.js`'e, `default`'u Node girişine bağlamak Wrangler/esbuild'in doğru girişi kendiliğinden seçmesini sağlıyor; Workers kullanıcısı `import { createClient } from '@clearance-rest/sdk'` yazar. `exports` tanımlanınca derin import'lar (`@clearance-rest/sdk/node/src/...`) kapanır; yalnızca kök, `./fetch` ve `./package.json` açıktır.

## 2026-10-03 — Koşullu güncelleme (HTTP 412) `ChallengeRequestError`'ın alt sınıfı olarak eklendi
Mevcut `catch (err) { if (err instanceof ChallengeRequestError) ... }` kodlarının davranışı değişmesin diye 412 için ayrı bir kök sınıf yerine `ChallengePreconditionError extends ChallengeRequestError` kullanıldı; `currentVersion` güncel metadata sürümünü taşır.
