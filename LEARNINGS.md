# LEARNINGS

## 2026-10-25 — Varlık tipleri OpenAPI bileşenlerinden, yanıt gövdeleri path'ten türetilir
API belgesi ortak şemaları `components.schemas` altında adlandırır (`NumberItem`, `EmailAccount`, `WebhookEndpoint`, `AuthLink` ...); `src/types.ts` bunları `components["schemas"][...]` ile alır, uca özgü yanıt gövdelerini ise `paths[...]` indeksleyerek (`SuccessBody`, `RequestBody`) türetir. Her ucun `operationId`'si `<servis>.<metod>` biçimindedir (SDK metod adı; inspector `op` etiketi aynı adın snake_case hâlidir). `captchas.resolve` yanıtı `type` ile ayrışan bir birleşimdir; `CaptchaResolveResponse` bunu dağıtarak `status`'a göre daraltır, böylece `type` daraltılınca `solution` o tipin çözümüne iner (`test/types.test.ts`).

## 2026-10-25 — Bekleme zaman aşımı HTTP 200 ile gelir; 2xx yanıtlarda da `success` bakılmalı
`/emails/wait` ve `/numbers/sms/wait` süre dolunca `200 { success: false, error: { code: "wait_timeout" } }` döner. Yalnızca HTTP durumuna bakan bir istemci bunu başarı sanır; taşıma katmanı her yanıtta `success === false` zarfını hata sayar. `captchas.resolve` bunun dışındadır: kendi `status` alanını (`solved` / `failed` / `timeout`) taşır ve yanıt olduğu gibi döner.

## 2026-10-25 — Inspector `with_labels` bağlamını olay yayılırken kendisi birleştirir
`@inspector-rest/sdk` label bağlamını (`with_labels`) her olayı üretirken okur; bu yüzden SDK'nın bağlamı bilmesi ya da yeniden dışa vermesi gerekmez, yalnızca olay payload'ındaki `labels` (`service`, `op`, istemci `labels`) taşınır. Kullanıcı `with_labels`'ı doğrudan inspector paketinden alır.

## 2026-10-25 — `verbatimModuleSyntax` CommonJS çıktısıyla çakışır
Aynı kaynaktan ESM (`dist/esm`) ve CommonJS (`dist/cjs`) üretilirken `verbatimModuleSyntax` CJS derlemesinde TS1286 hatası verir; tür içe aktarmaları açıkça `import type` ile yazılır ve bayrak kullanılmaz. `dist/cjs/package.json` (`type: commonjs`) build betiği tarafından yazılır, aksi halde kök paketin `type: module` ayarı CJS dosyalarını ESM sayar.
