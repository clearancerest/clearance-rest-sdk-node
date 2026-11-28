import type { RequestOptions, WaitOptions } from "../http.js";
import type { CaptchaResolveRequest, CaptchaResolveResponse, CaptchaTypesResponse } from "../types.js";
import type { ServiceContext } from "./context.js";

export function createCaptchas({ transport }: ServiceContext) {
	return {
		/**
		 * Captcha'yı çözer ve sonuç gelene kadar bekler (`POST /captchas/resolve`). Yanıt kendi `status` alanını taşır:
		 * `solved` (`solution` dolu, ücretlendirilir), `failed` (`error`) ya da `timeout` (bekleme süresi doldu); son ikisi
		 * ücretsizdir ve hata fırlatılmaz (çözücünün çözümü tipin sözleşmesine uymazsa `failed` ve `error.code: "invalid_solution"`).
		 * Ücret çözümün gerçek maliyetine göre tipin fiyat aralığında belirlenir (`price`); istek kabulünde aralığın üst sınırı bakiyede tutulur.
		 * Geçersiz alan ve 10000 ms'den kısa `timeout` (`invalid_service_timeout`, `details.min_ms`) `ValidationError`, çözücü yoksa
		 * `ProviderUnavailableError`, hiçbir çözücü tipin fiyat aralığında çözemiyorsa `PriceLimitExceededError` fırlar.
		 * Gövde `type`, tipe özgü alanlar (`website_url`, `website_key`, ...) ve isteğe bağlı `mode` içerir.
		 */
		resolve: (request: CaptchaResolveRequest, options?: WaitOptions) =>
			transport.json<CaptchaResolveResponse>({ method: "POST", path: "/captchas/resolve", body: request, op: "captchas.resolve", wait: true, options }),

		/** Desteklenen tipler, alanları, çözüm alanları, modları ve 1000 çözümün fiyat aralığı (`price: { min_per_1000, max_per_1000 }`, fiyatsız tipte `null`). */
		types: (options?: RequestOptions) => transport.json<CaptchaTypesResponse>({ method: "GET", path: "/captchas/types", op: "captchas.types", options }),
	};
}

export type CaptchasService = ReturnType<typeof createCaptchas>;
