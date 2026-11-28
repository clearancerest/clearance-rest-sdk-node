// SDK hata hiyerarşisi (PHP SDK'sındaki istisnalarla paralel). Her hata `code` (API'nin snake_case hata kodu
// ya da SDK'nın kendi kodu) taşır; `instanceof` ile sınıfa, `error.code` ile tek tek koda göre ayrım yapılabilir.
//
//   ClearanceRestError                   taban
//   ├─ ConfigurationError                SDK yanlış yapılandırıldı (API anahtarı yok)
//   ├─ NetworkError                      istek sunucuya ulaşamadı / bağlantı koptu
//   │  ├─ RequestTimeoutError            istemci tarafı üst süre doldu
//   │  └─ RequestAbortedError            çağıranın AbortSignal'i ile iptal
//   ├─ WebhookSignatureError             webhook imzası / gövdesi geçersiz
//   └─ ApiError                          API bir hata yanıtı döndürdü (HTTP durumu + `error` zarfı)
//      ├─ ValidationError                HTTP 400 (validation_error dahil)
//      ├─ AuthenticationError            401
//      ├─ InsufficientBalanceError       insufficient_balance (402)
//      ├─ SpendLimitExceededError        spend_limit_exceeded (402)
//      ├─ PermissionError                403
//      ├─ NotFoundError                  404
//      ├─ ConflictError                  409
//      ├─ PreconditionFailedError        metadata_version_mismatch (412): `ifMatch` sürümü eski
//      ├─ RateLimitError                 429
//      ├─ ProviderUnavailableError       provider_unavailable, supply_unavailable (503)
//      ├─ PriceLimitExceededError        price_limit_exceeded (503)
//      ├─ ServerError                    diğer 5xx
//      └─ WaitTimeoutError               wait_timeout: bekleme süresi doldu

export interface ErrorInit {
	code: string;
	status?: number | null;
	details?: Record<string, unknown> | null;
	body?: unknown;
	cause?: unknown;
	requestId?: string | null;
}

export class ClearanceRestError extends Error {
	/** API'nin snake_case hata kodu (`insufficient_balance`, `wait_timeout`, ...) ya da SDK'nın kendi kodu (`network_error`, ...). */
	readonly code: string;
	/** HTTP durum kodu; istek yanıt almadan başarısız olduysa `null`. */
	readonly status: number | null;
	/** API'nin `error.details` alanı. */
	readonly details: Record<string, unknown> | null;
	/** Ayrıştırılmış yanıt gövdesi (varsa). */
	readonly body: unknown;
	/** Inspector olaylarındaki `request_id` ile aynı kimlik; istek gönderilmeden fırlayan hatalarda `null`. */
	requestId: string | null;

	constructor(message: string, init: ErrorInit) {
		super(message, init.cause === undefined ? undefined : { cause: init.cause });
		this.name = new.target.name;
		this.code = init.code;
		this.status = init.status ?? null;
		this.details = init.details ?? null;
		this.body = init.body ?? null;
		this.requestId = init.requestId ?? null;
	}
}

export class ConfigurationError extends ClearanceRestError {
	constructor(message: string) {
		super(message, { code: "configuration_error" });
	}
}

/** İstek API'ye ulaşamadı ya da yanıt alınamadan koptu. */
export class NetworkError extends ClearanceRestError {
	constructor(message: string, init: { code?: string; cause?: unknown; requestId?: string | null } = {}) {
		super(message, { ...init, code: init.code ?? "network_error" });
	}
}

/** İstemci tarafı üst süre doldu (bekleme uçlarında sunucu beklemesi + `graceMs`). Sunucunun kendi bekleme zaman aşımı `WaitTimeoutError`'dır. */
export class RequestTimeoutError extends NetworkError {
	/** İstek başlayalı geçen süre (ms). */
	readonly waitedMs: number;

	constructor(message: string, init: { waitedMs: number; cause?: unknown; requestId?: string | null }) {
		super(message, { code: "request_timeout", cause: init.cause, requestId: init.requestId });
		this.waitedMs = init.waitedMs;
	}
}

export class RequestAbortedError extends NetworkError {
	constructor(message: string, init: { cause?: unknown; requestId?: string | null } = {}) {
		super(message, { code: "request_aborted", ...init });
	}
}

export class WebhookSignatureError extends ClearanceRestError {
	constructor(message: string, code: "invalid_signature" | "invalid_payload" = "invalid_signature", cause?: unknown) {
		super(message, { code, cause });
	}
}

/** API'nin döndürdüğü her hata (HTTP 4xx/5xx ya da `success: false` taşıyan 200 yanıt). */
export class ApiError extends ClearanceRestError {
	constructor(message: string, init: ErrorInit) {
		super(message, init);
	}
}

export class ValidationError extends ApiError {
	/** `details.issues`: `[{ path, message, code }]`. */
	get issues(): Array<{ path: unknown; message: string; code?: string }> {
		const issues = this.details?.issues;
		return Array.isArray(issues) ? (issues as Array<{ path: unknown; message: string; code?: string }>) : [];
	}
}

export class AuthenticationError extends ApiError {}

export class InsufficientBalanceError extends ApiError {}

export class SpendLimitExceededError extends ApiError {}

export class PermissionError extends ApiError {}

export class NotFoundError extends ApiError {}

export class ConflictError extends ApiError {}

/** Metadata güncellemesinde `ifMatch` sürümü kaynağın güncel sürümüyle uyuşmuyor. Kaynağı yeniden okuyup tekrar deneyin. */
export class PreconditionFailedError extends ApiError {
	/** Kaynağın güncel `metadata_version` değeri (`details.current_version`). */
	get currentVersion(): number | null {
		const value = this.details?.current_version;
		return typeof value === "number" ? value : null;
	}
}

export class RateLimitError extends ApiError {}

/** Şu an isteği karşılayabilecek bir çözücü / tedarikçi yok (ör. `mode: "browser"` için bağlı worker yok); kısa süre sonra yeniden denenebilir. */
export class ProviderUnavailableError extends ApiError {}

/** Hiçbir çözücü isteği tipin yayınlanan fiyat aralığında karşılayamıyor (`price_limit_exceeded`); hiçbir şey ücretlendirilmedi. Aynı istek kısa sürede başarılı olmayabilir. */
export class PriceLimitExceededError extends ApiError {}

export class ServerError extends ApiError {}

/**
 * Bekleme süresi doldu: `emails.wait` / `numbers.waitForSms` için API'nin `wait_timeout` yanıtı (HTTP 200 +
 * `success: false`). Bu bir arıza değildir; çağıran tekrar bekleyebilir.
 */
export class WaitTimeoutError extends ApiError {}

interface Envelope {
	code: string;
	message: string;
	details: Record<string, unknown> | null;
}

function readEnvelope(body: unknown): Envelope | null {
	if (!body || typeof body !== "object") return null;
	const error = (body as { error?: unknown }).error;
	if (!error || typeof error !== "object") return null;
	const { code, message, details } = error as { code?: unknown; message?: unknown; details?: unknown };
	if (typeof code !== "string") return null;
	return {
		code,
		message: typeof message === "string" && message ? message : code,
		details: details && typeof details === "object" ? (details as Record<string, unknown>) : null,
	};
}

/**
 * Bir hata yanıtını (HTTP 4xx/5xx ya da `success: false`) tipli hataya çevirir. Önce `error.code`'a,
 * sonra HTTP durumuna bakılır.
 */
export function errorFromResponse(status: number, body: unknown, requestId?: string | null): ApiError {
	const envelope = readEnvelope(body);
	const code = envelope?.code ?? "http_error";
	const message = envelope?.message ?? (typeof body === "string" && body ? body : `HTTP error: ${status}`);
	const init: ErrorInit = { code, status, details: envelope?.details ?? null, body, requestId };

	switch (code) {
		case "validation_error":
			return new ValidationError(message, init);
		case "insufficient_balance":
			return new InsufficientBalanceError(message, init);
		case "spend_limit_exceeded":
			return new SpendLimitExceededError(message, init);
		case "metadata_version_mismatch":
			return new PreconditionFailedError(message, init);
		case "wait_timeout":
			return new WaitTimeoutError(message, init);
		case "provider_unavailable":
		case "supply_unavailable":
			return new ProviderUnavailableError(message, init);
		case "price_limit_exceeded":
			return new PriceLimitExceededError(message, init);
		default:
	}

	if (status === 401) return new AuthenticationError(message, init);
	if (status === 400) return new ValidationError(message, init);
	if (status === 403) return new PermissionError(message, init);
	if (status === 404) return new NotFoundError(message, init);
	if (status === 409) return new ConflictError(message, init);
	if (status === 412) return new PreconditionFailedError(message, init);
	if (status === 429) return new RateLimitError(message, init);
	if (status >= 500) return new ServerError(message, init);
	return new ApiError(message, init);
}

/** API'nin dokümante ettiği başlıca hata kodları (otomatik tamamlama için); başka kodlar da gelebilir. */
export type KnownErrorCode =
	| "validation_error"
	| "bad_request"
	| "invalid_service_timeout"
	| "invalid_cursor"
	| "invalid_limit"
	| "invalid_metadata"
	| "invalid_if_match"
	| "invalid_regex"
	| "number_required"
	| "invalid_timestamp"
	| "missing_api_key"
	| "invalid_api_key"
	| "insufficient_balance"
	| "spend_limit_exceeded"
	| "team_suspended"
	| "email_not_verified"
	| "not_found"
	| "number_not_found"
	| "email_account_not_found"
	| "attachment_not_found"
	| "oauth_result_not_found"
	| "auth_link_not_found"
	| "webhook_endpoint_not_found"
	| "webhook_delivery_not_found"
	| "no_numbers_available"
	| "number_unavailable"
	| "max_price_too_low"
	| "number_not_active"
	| "release_too_early"
	| "resend_not_supported"
	| "email_account_exists"
	| "webhook_endpoint_disabled"
	| "webhook_delivery_not_failed"
	| "webhook_endpoint_limit"
	| "metadata_version_mismatch"
	| "metadata_too_large"
	| "payload_too_large"
	| "rate_limited"
	| "unsupported_request"
	| "provider_unavailable"
	| "supply_unavailable"
	| "price_limit_exceeded"
	| "platform_unavailable"
	| "upstream_error"
	| "price_unavailable"
	| "wait_timeout"
	| "internal_error"
	| (string & {});
