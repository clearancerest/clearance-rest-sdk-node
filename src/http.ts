// SDK'nın tüm HTTP trafiği buradan geçer: başlıklar (`X-Client`, `X-API-Key`, `X-Service-Timeout`), istemci
// tarafı üst süre, yanıtın ayrıştırılması, hata zarfının tipli hataya çevrilmesi ve inspector olayları.
//
// Tek mantık her çalışma zamanında çalışır (Node ≥ 20, Cloudflare Workers, tarayıcı): HTTP axios ile yapılır
// (varsayılan adapter sırası `fetch` → `xhr` → `http`). `process`, `Buffer` ve `node:*` kullanılmaz.
// Otomatik yeniden deneme yoktur.

import axios from "axios";
import type { AxiosRequestConfig, RawAxiosRequestHeaders } from "axios";
import { ApiError, ClearanceRestError, NetworkError, RequestAbortedError, RequestTimeoutError, errorFromResponse } from "./errors.js";
import { createEmitter, normalizeLabels } from "./inspector.js";
import type { Inspector } from "./inspector.js";

export const DEFAULT_BASE_URL = "https://api.clearance.rest";
/** `X-Service-Timeout` varsayılanı (ms): bekleme uçlarında sunucunun bekleyeceği süre. */
export const DEFAULT_WAIT_TIMEOUT_MS = 120_000;
/** Bekleme olmayan isteklerde istemci tarafı üst süre (ms). */
export const DEFAULT_REQUEST_TIMEOUT_MS = 30_000;
/** Bekleme uçlarında sunucu süresinin ardından istemcinin vazgeçmeden önce bekleyeceği pay (ms). */
export const DEFAULT_GRACE_MS = 15_000;

/** Her çağrıya verilebilen ortak seçenekler. */
export interface RequestOptions {
	/** Çağıranın iptal sinyali. */
	signal?: AbortSignal;
	/** Yalnızca bu çağrıya eklenen başlıklar. */
	headers?: Record<string, string>;
}

/** Bekleme çağrılarının (`emails.wait`, `numbers.waitForSms`, `captchas.resolve`) seçenekleri. */
export interface WaitOptions extends RequestOptions {
	/** Sunucunun bekleyeceği süre (ms, `X-Service-Timeout`). Verilmezse istemcinin `timeout` değeri. */
	timeout?: number;
}

export interface RequestSpec {
	method: "GET" | "POST" | "PATCH" | "DELETE";
	path: string;
	query?: Record<string, string | undefined>;
	body?: unknown;
	headers?: Record<string, string | undefined>;
	/** Inspector `op` label'ı: `<service>.<snake_case metod>`, ör. `numbers.list_items`. */
	op: string;
	options?: RequestOptions | WaitOptions;
	/** Bekleme çağrısı: `X-Service-Timeout` gönderilir ve istemci üst süresi buna göre uzar. */
	wait?: boolean;
}

export interface BinaryResult {
	data: Uint8Array;
	contentType: string | null;
	contentDisposition: string | null;
}

export interface TransportConfig {
	baseUrl: string;
	apiKey?: string;
	headers?: Record<string, string>;
	/** Bekleme çağrılarının varsayılan süresi (ms). */
	timeout: number;
	/** Bekleme olmayan çağrıların istemci üst süresi (ms). */
	requestTimeout: number;
	/** Bekleme çağrılarında sunucu süresine eklenen pay (ms). */
	graceMs: number;
	inspector?: Inspector;
	/** Her isteğin inspector olaylarına eklenen label'lar. */
	labels?: Record<string, unknown>;
	/** axios adapter'ı ya da adapter adları (varsayılan `["fetch", "xhr", "http"]`). */
	adapter?: AxiosRequestConfig["adapter"];
}

export interface Transport {
	json<T>(spec: RequestSpec): Promise<T>;
	binary(spec: RequestSpec): Promise<BinaryResult>;
}

const TIMEOUT_CODES = new Set(["ECONNABORTED", "ETIMEDOUT"]);
const decoder = new TextDecoder();

function toBytes(data: unknown): Uint8Array {
	if (data === undefined || data === null) return new Uint8Array(0);
	if (typeof data === "string") return new TextEncoder().encode(data);
	if (data instanceof ArrayBuffer) return new Uint8Array(data);
	if (ArrayBuffer.isView(data)) return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
	return new TextEncoder().encode(String(data));
}

const headerOf = (headers: unknown, name: string): string | null => {
	const h = headers as { get?: (name: string) => unknown } & Record<string, unknown>;
	const value = typeof h?.get === "function" ? h.get(name) : h?.[name];
	return value === undefined || value === null ? null : String(value);
};

const headersToObject = (headers: unknown): Record<string, string> => {
	const h = headers as { toJSON?: () => Record<string, unknown> } | undefined;
	const raw = typeof h?.toJSON === "function" ? h.toJSON() : { ...(headers as Record<string, unknown> | undefined) };
	const out: Record<string, string> = {};
	for (const [key, value] of Object.entries(raw)) if (value !== undefined && value !== null) out[key] = String(value);
	return out;
};

function buildUrl(baseUrl: string, path: string, query: RequestSpec["query"]): string {
	const url = new URL(`${baseUrl.replace(/\/+$/, "")}${path.startsWith("/") ? path : `/${path}`}`);
	for (const [key, value] of Object.entries(query ?? {})) if (value !== undefined) url.searchParams.append(key, value);
	return url.toString();
}

export function createTransport(config: TransportConfig): Transport {
	const emit = createEmitter(config.inspector);
	const http = axios.create({
		adapter: config.adapter ?? ["fetch", "xhr", "http"],
		// Ham gövdeyi biz ayrıştırırız; 2xx dışı yanıtlar da hata zarfı olarak okunur.
		responseType: "arraybuffer",
		transformResponse: [(data: unknown) => data],
		validateStatus: () => true,
	});

	/** Bir isteği gönderir; olayları yayar. Yanıt alındıysa `request_id`'yle birlikte döner. */
	async function perform(spec: RequestSpec, readBody: (bytes: Uint8Array, status: number) => { parseOk: boolean; raw: string | undefined }) {
		const options = spec.options ?? {};
		const requestId = globalThis.crypto.randomUUID();
		const url = buildUrl(config.baseUrl, spec.path, spec.query);

		const headers: Record<string, string> = { Accept: "application/json", ...config.headers };
		if (config.apiKey) headers["X-API-Key"] = config.apiKey;
		for (const source of [spec.headers, options.headers]) {
			for (const [key, value] of Object.entries(source ?? {})) if (value !== undefined) headers[key] = value;
		}
		headers["X-Client"] = "sdk-node";

		let deadlineMs = config.requestTimeout;
		if (spec.wait) {
			const requested = Number((options as WaitOptions).timeout);
			const serverTimeoutMs = Number.isFinite(requested) && requested > 0 ? Math.floor(requested) : config.timeout;
			headers["X-Service-Timeout"] = String(serverTimeoutMs);
			deadlineMs = serverTimeoutMs + config.graceMs;
		}

		let data: string | undefined;
		if (spec.body !== undefined) {
			data = JSON.stringify(spec.body);
			headers["Content-Type"] = "application/json";
		}

		const labels = normalizeLabels({ ...config.labels, service: spec.op.split(".")[0], op: spec.op });
		const method = spec.method;
		const startedAt = Date.now();
		const elapsed = () => Date.now() - startedAt;

		emit("request", { request_id: requestId, labels, attempt: 1, method, url, headers: { ...headers }, body: data });

		/** Hatayı bildirir ve (settled(error) ile kapatarak) fırlatır. */
		const fail = (error: ClearanceRestError, phase: "network" | "parse" | "domain"): never => {
			error.requestId = requestId;
			emit("error", { request_id: requestId, labels, attempt: 1, phase, error });
			emit("settled", { request_id: requestId, labels, method, url, attempts: 1, outcome: "error", duration_ms: elapsed(), error });
			throw error;
		};

		const request: AxiosRequestConfig = {
			url,
			method,
			// Gövdesiz isteklerde axios `Content-Type: application/x-www-form-urlencoded` ekler; API bu türü 415 ile
			// reddeder. `false` başlığın hiç gönderilmemesini sağlar.
			headers: (data === undefined ? { ...headers, "Content-Type": false } : headers) as RawAxiosRequestHeaders,
			data,
			timeout: deadlineMs,
			signal: options.signal,
		};

		let response;
		try {
			response = await http.request(request);
		} catch (cause) {
			const code = (cause as { code?: string } | null)?.code;
			if (options.signal?.aborted || axios.isCancel(cause)) {
				return fail(new RequestAbortedError("The request was cancelled by the caller", { cause }), "network");
			}
			if (code && TIMEOUT_CODES.has(code)) {
				return fail(new RequestTimeoutError("The request timed out (client deadline).", { waitedMs: elapsed(), cause }), "network");
			}
			return fail(new NetworkError(`The network request failed: ${(cause as Error | undefined)?.message ?? String(cause)}`, { cause }), "network");
		}

		const bytes = toBytes(response.data);
		emit("response", { request_id: requestId, labels, attempt: 1, status: response.status, headers: headersToObject(response.headers), duration_ms: elapsed() });
		const { parseOk, raw } = readBody(bytes, response.status);
		emit("body", { request_id: requestId, labels, attempt: 1, bytes: bytes.byteLength, parse_ok: parseOk, read_ms: 0, raw_body: raw });

		const succeed = () => emit("settled", { request_id: requestId, labels, method, url, attempts: 1, outcome: "ok", duration_ms: elapsed() });
		return { status: response.status, headers: response.headers, bytes, fail, succeed };
	}

	const isJsonType = (headers: unknown) => (headerOf(headers, "content-type") ?? "").includes("json");

	return {
		async json<T>(spec: RequestSpec): Promise<T> {
			const text = { value: "" };
			const result = await perform(spec, (bytes) => {
				text.value = decoder.decode(bytes);
				return { parseOk: true, raw: text.value };
			});
			const { status, headers, fail, succeed } = result;

			let parsed: unknown = text.value;
			if (isJsonType(headers) && text.value !== "") {
				try {
					parsed = JSON.parse(text.value);
				} catch (cause) {
					return fail(new ApiError("The server returned an invalid response.", { code: "invalid_response", status, body: text.value, cause }), "parse");
				}
			}

			const failed = status < 200 || status >= 300 || (parsed !== null && typeof parsed === "object" && (parsed as { success?: unknown }).success === false);
			if (failed) return fail(errorFromResponse(status, parsed), "domain");
			if (parsed === null || typeof parsed !== "object") {
				return fail(new ApiError("The server returned an invalid response.", { code: "invalid_response", status, body: text.value }), "parse");
			}
			succeed();
			return parsed as T;
		},

		async binary(spec: RequestSpec): Promise<BinaryResult> {
			const result = await perform(spec, (bytes, status) => (status >= 200 && status < 300 ? { parseOk: true, raw: undefined } : { parseOk: true, raw: decoder.decode(bytes) }));
			const { status, headers, bytes, fail, succeed } = result;
			if (status >= 200 && status < 300) {
				succeed();
				return { data: bytes, contentType: headerOf(headers, "content-type"), contentDisposition: headerOf(headers, "content-disposition") };
			}
			const text = decoder.decode(bytes);
			let parsed: unknown = text;
			try {
				parsed = JSON.parse(text);
			} catch {
				// JSON olmayan hata gövdesi metin olarak kalır.
			}
			return fail(errorFromResponse(status, parsed), "domain");
		},
	};
}
