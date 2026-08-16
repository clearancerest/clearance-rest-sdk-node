# Changelog

## 0.1.0

İlk sürüm. `visa-slots-vfs/src/challenges/` içindeki `captchas`/`emails`/`numbers`/`multichannel`
istemcisinin VFS'ten bağımsız, genel amaçlı bir SDK'e taşınmasıyla oluştu (`hash/` alt modülü VFS'e
özgü olduğu için taşınmadı, `visa-slots-vfs`'te kaldı).

### Yeni
- `captchas`: `resolve`, `solve_turnstile`, `solve_cloudflare`, `solve_hcaptcha`, `solve_image`, `health`
- `hcaptcha`: bağımsız NoneCap tarayıcı mikroservisine (`sqaft-challenges-captchas-hcaptcha`) doğrudan istemci — `resolve`, `health`
- `emails`: `get_email`, `get_attachment`, `health`, `gmail.{oauth_start_url,oauth_result,accounts,disconnect_account}`
- `numbers`: `sms_wait`, `list`, `release`, `health`, `trigger_twilio_sync`, `twilio.{countries,availables,rent}`, `mobile.{verify_start,verify_confirm,me.*,claim.*,download_apk_url}`
- Transport: axios (keep-alive connection pooling, `X-Service-Timeout` header desteği, geçici ağ hatalarında retry)

### Kapsam dışı (bilinçli)
- `POST /callback/:jobId`, `POST /callbacks/mobile/sms`, `POST /gmail/push` gibi sağlayıcı/cihaz tarafından çağrılan webhook'lar — SDK bir istemci, bir sunucu değil.
- `GET /providers/mobile/claim/socket` (WebSocket) — yalnızca `mobile.claim.socket_url()` ile URL üretimi; SDK'nin transport'u axios/HTTP'dir, WebSocket istemcisi taşımaz.
