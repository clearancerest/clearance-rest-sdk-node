# LEARNINGS

## 2026-10-03 — `@sqaft/reverse-client` motoru (impit) Cloudflare Workers'ta yüklenemez
Motorun `require('impit')` çağrısı native bir NAPI ikilisine bağlanır; workerd `.node` dosyası yükleyemez ve `nodejs_compat` bunu çözmez (Wrangler paketlerken `No loader is configured for ".node" files` ile durur, çalışma anında ise impit "non-standard runtime" hatası verir). Bu yüzden SDK'nın HTTP katmanı impit'siz, her çalışma zamanında çalışan bir gönderici kodundadır (`src/core/sender.js`).

## 2026-10-03 — Eski motor her isteği TLS doğrulaması kapalı atıyordu
reverse-client `create_client` impit'i `ignoreTlsErrors: true` ile kuruyor; motorla atılan istekler sertifika doğrulamadan gider. SDK'nın göndericisi Node'un varsayılan TLS doğrulamasını kullanır ve motorun varsayılan XHR başlıklarını (`Accept-Language: tr-TR`, `Sec-Fetch-*`) göndermez.

## 2026-10-03 — Koşullu güncelleme (HTTP 412) `ChallengeRequestError`'ın alt sınıfı olarak eklendi
Mevcut `catch (err) { if (err instanceof ChallengeRequestError) ... }` kodlarının davranışı değişmesin diye 412 için ayrı bir kök sınıf yerine `ChallengePreconditionError extends ChallengeRequestError` kullanıldı; `currentVersion` güncel metadata sürümünü taşır.

## 2026-10-06 — axios'un `fetch` adapter'ı her çalışma zamanında aynı mantığı çalıştırır
`adapter: ['fetch', 'xhr', 'http']` sırası Node ≥ 20, Workers ve tarayıcıda hep `fetch` adapter'ını seçer; böylece ayrı Node ve Workers girişlerine gerek kalmadı. `validateStatus: () => true`, `responseType: 'text'` ve identity `transformResponse` ile ham gövde bize gelir ve 2xx dışı yanıtlar da deklaratif kurallara girer. Test için `adapter` olarak düz bir fonksiyon verilebilir.

## 2026-10-06 — Domain hatası `settled(ok)`'tan sonra gelir
Yanıt taşıma düzeyinde tamamlandığı için inspector adapter'ı isteği `settled(ok)` kapatır; kuraldan fırlayan hata ardından `error` (`phase: domain`) olarak bildirilir. Inspector API bu sırayı kabul eder ve isteği `error` gösterir (geç gelen `settled(ok)` mevcut hatayı ezmez, domain hatası da yerleşik outcome'u `error`'a çevirir).

## 2026-10-06 — Guzzle middleware'i enjekte edilen client'a eklenemez
`new Client(httpClient: ...)` ile verilen Guzzle client'ının handler yığınına dışarıdan middleware itilemez; PHP tarafında inspector event'leri bu yüzden `Transport::send()` içinde üretilir.

## 2026-10-06 — Composer yalnızca kök paketin `repositories` alanını okur
`sqaft/inspector-sdk` VCS repository'siyle alındığı için bu SDK'yı kullanan her projenin `composer.json`'ına aynı `repositories` satırı eklenmelidir; aksi halde bağımlılık çözülemez.
