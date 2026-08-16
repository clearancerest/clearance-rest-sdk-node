# Changelog

## 0.2.0 — kırıcı değişiklik: mimari sadeleştirme

0.1.0'daki API tamamen kaldırıldı. Önceki sürüm her provider/captcha-tipi için
ayrı bir method (`solve_turnstile`, `solve_cloudflare`, `solve_hcaptcha`,
`solve_image`) üretiyordu; bu servise yeni bir provider eklendiğinde SDK'nin
de güncellenmesini gerektiren, esnekliği azaltan bir bağımlılıktı. `visa-slots-api`
(`@visaslotsio/api`) referans alınarak yeniden yazıldı: her HTTP endpoint için
tek bir dosya/method, paylaşılan hiçbir "request helper" ya da hata sınıfı
yok, yanıt hiç yorumlanmıyor.

- **Kaldırıldı:** `create_client()` (config/init adımı yok, artık düz
  `require('@sqaft/challenges-sdk')`), `errors` namespace'i, `utils`
  namespace'i, `hcaptcha` modülü, tüm `solve_*` fonksiyonları, `axios`
  bağımlılığı (artık sıfır runtime dependency, global `fetch()` kullanılıyor).
- **Yeni:** `captchas.resolve`, `emails.wait`, `numbers.wait` — SDK'nin
  kapsamı bilerek yalnızca fiilen kullanılan bu üç "bekleyen" uca daraltıldı.

## 0.1.0

İlk sürüm (bkz. git geçmişi) — `visa-slots-vfs/src/challenges/`'in genel
amaçlı bir SDK'e taşınmasıyla oluştu, 0.2.0'da yukarıdaki gerekçeyle
sadeleştirildi.
