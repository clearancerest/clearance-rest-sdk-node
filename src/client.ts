import { ConfigurationError } from "./errors.js";
import { DEFAULT_BASE_URL, DEFAULT_GRACE_MS, DEFAULT_REQUEST_TIMEOUT_MS, DEFAULT_WAIT_TIMEOUT_MS, createTransport } from "./http.js";
import type { TransportConfig } from "./http.js";
import type { Inspector } from "./inspector.js";
import { createAccount } from "./services/account.js";
import { createCaptchas } from "./services/captchas.js";
import { createEmails } from "./services/emails.js";
import { createNumbers } from "./services/numbers.js";
import { createWebhooks } from "./services/webhooks.js";

export interface ClientOptions {
	/** Projenin API anahtarı (`cr_live_...`), `X-API-Key` olarak gönderilir. `headers` içinde `Authorization` varsa zorunlu değildir. */
	apiKey?: string;
	/** API kök adresi (varsayılan `https://api.clearance.rest`). */
	baseUrl?: string;
	/** Her isteğe eklenen başlıklar (ör. `Authorization`). `X-Client` ezilemez. */
	headers?: Record<string, string>;
	/** Bekleme uçlarında (`emails.wait`, `numbers.waitForSms`, `captchas.resolve`) sunucunun bekleyeceği varsayılan süre (ms, `X-Service-Timeout`). Varsayılan 120000. */
	timeout?: number;
	/** Bekleme olmayan çağrıların istemci tarafı üst süresi (ms). Varsayılan 30000. */
	requestTimeout?: number;
	/** Bekleme çağrılarında sunucu süresinin ardından istemcinin vazgeçmeden önce bekleyeceği pay (ms). Varsayılan 15000. */
	graceMs?: number;
	/** Her isteğin inspector olaylarına eklenen label'lar (`service` ve `op` ezilemez). */
	labels?: Record<string, unknown>;
	/** İstek olaylarını alan isteğe bağlı gözlemci (bkz. `Inspector`). */
	inspector?: Inspector;
	/** axios adapter'ı ya da adapter adları (varsayılan `["fetch", "xhr", "http"]`); testler ve özel taşıyıcılar içindir. */
	adapter?: TransportConfig["adapter"];
}

export interface Client {
	numbers: ReturnType<typeof createNumbers>;
	emails: ReturnType<typeof createEmails>;
	captchas: ReturnType<typeof createCaptchas>;
	webhooks: ReturnType<typeof createWebhooks>;
	account: ReturnType<typeof createAccount>;
}

const hasAuthorization = (headers: Record<string, string> | undefined): boolean =>
	Object.keys(headers ?? {}).some((key) => key.toLowerCase() === "authorization");

/**
 * Bir istemci kurar. Ortam değişkeni okumaz (bkz. `index.ts` içindeki `createClient`).
 * API anahtarı da `Authorization` başlığı da yoksa `ConfigurationError` fırlatır.
 */
export function createClientCore(options: ClientOptions = {}): Client {
	if (!options.apiKey && !hasAuthorization(options.headers)) {
		throw new ConfigurationError("An API key is required: pass `apiKey` or an `Authorization` header.");
	}
	const positive = (value: unknown, fallback: number): number => {
		const number = Number(value);
		return Number.isFinite(number) && number > 0 ? Math.floor(number) : fallback;
	};
	const transport = createTransport({
		baseUrl: options.baseUrl || DEFAULT_BASE_URL,
		apiKey: options.apiKey,
		headers: options.headers,
		timeout: positive(options.timeout, DEFAULT_WAIT_TIMEOUT_MS),
		requestTimeout: positive(options.requestTimeout, DEFAULT_REQUEST_TIMEOUT_MS),
		graceMs: positive(options.graceMs, DEFAULT_GRACE_MS),
		labels: options.labels,
		inspector: options.inspector,
		adapter: options.adapter,
	});
	const context = { transport };
	return {
		numbers: createNumbers(context),
		emails: createEmails(context),
		captchas: createCaptchas(context),
		webhooks: createWebhooks(context),
		account: createAccount(context),
	};
}
