// @clearance-rest/sdk tip tanımları (Node, Cloudflare Workers ve tarayıcı için tek giriş).

// ── Hatalar ────────────────────────────────────────────────────────────────

export class ChallengeError extends Error {
	status: number | null;
	data: any;
	service: string | null;
	/** İstek korelasyon id'si (inspector event'leriyle eşleşir). */
	request_id?: string;
	constructor(message: string, options?: { status?: number; data?: any; service?: string; requestId?: string });
}
export class ChallengeTimeoutError extends ChallengeError {
	waitedMs: number | null;
	jobId: string | null;
}
export class ChallengeProviderError extends ChallengeError {
	provider: string | null;
	providerCode: string | null;
}
export class ChallengeNoResultError extends ChallengeError {}
export class ChallengeRequestError extends ChallengeError {}
/** Koşullu güncelleme reddedildi (HTTP 412): `ifMatch` sürümü güncel sürümle eşleşmiyor. */
export class ChallengePreconditionError extends ChallengeRequestError {
	/** Kaynağın güncel metadata sürümü. */
	currentVersion: number | null;
}

// ── Ortak seçenekler ─────────────────────────────────────────────────────

export interface RequestOptions {
	/** `X-Service-Timeout` (ms); verilmezse istemci varsayılanı (120000). */
	timeout?: number;
	/** Çağıranın iptal sinyali. */
	signal?: AbortSignal;
	/** Event'lere eklenen ek label'lar; SDK'nın `op` label'ını ezemez. */
	labels?: Record<string, any>;
}

export type Cursor = string;

export interface Page<T> {
	success: true;
	next_cursor: Cursor | null;
	items?: T[];
}

// ── Numbers ───────────────────────────────────────────────────────────────

export type NumberStatus = 'ACTIVE' | 'OFFLINE' | 'SIM_REMOVED' | 'MOVED' | 'RELEASED' | 'EXPIRED' | 'UNASSIGNED';
export type NumberProviderName = 'twilio' | 'mobile' | 'herosms';
export type NumberCapability = 'sms' | 'mms' | 'voice' | 'fax';
export type Metadata = Record<string, any>;

export interface NumberItem {
	id: string;
	phone_number: string;
	number_provider: NumberProviderName;
	/** Twilio `PNxxx` / Hero SMS `activationId`; mobile'da `null`. */
	provider_sid: string | null;
	status: NumberStatus;
	status_reason: string | null;
	capabilities: { sms?: boolean; mms?: boolean; voice?: boolean; fax?: boolean } | null;
	assigned_at: number | null;
	ended_at: number | null;
	expires_at: number | null;
	renews_at: number | null;
	created_at: number;
	updated_at: number;
	/** Projenin bu numara üzerindeki serbest JSON'u. */
	metadata: Metadata;
	/** Metadata sürümü; `updateMetadata({ ifMatch })` ile kullanılır. */
	version: number;
	mobile?: { carrier_name: string | null; present: boolean; verified_at: number | null; last_seen_at: number | null; online: boolean };
	herosms?: {
		activation_id: string | null;
		service_code: string | null;
		operator: string | null;
		cost: number | null;
		currency: string | null;
		expires_at: number | null;
		first_sms_at: number | null;
	};
}

export interface NumberSearchOptions extends RequestOptions {
	status?: NumberStatus | NumberStatus[];
	numberProvider?: NumberProviderName | NumberProviderName[];
	capability?: NumberCapability | NumberCapability[];
	/** Tam eşleşme (E.164). */
	phoneNumber?: string;
	/** Üst seviye anahtarın değeri verilen string'e eşit olanlar (`metadata.<anahtar>=<değer>`). */
	metadata?: Record<string, string>;
	/** Bu metadata anahtarlarını taşımayanlar. */
	metadataAbsent?: string | string[];
	/** 1-200 (varsayılan 50). */
	limit?: number;
	cursor?: Cursor;
}

export interface MetadataUpdateOptions extends RequestOptions {
	/** JSON Merge Patch (RFC 7396): anahtarlar birleştirilir, değeri `null` olan silinir. ≤ 16 KB, ≤ 5 seviye. */
	metadata: Metadata;
	/** Beklenen metadata sürümü (`3` ya da `'"3"'`); eşleşmezse `ChallengePreconditionError`. */
	ifMatch?: number | string;
}

export interface NumbersService {
	wait(options: RequestOptions & {
		number: string;
		timestamp?: number;
		sender?: string;
		matchRegex?: string;
		codeRegex?: string;
		requireCode?: boolean;
	}): Promise<any>;
	rent(options?: RequestOptions & Record<string, any>): Promise<any>;
	rentCheapest(options: RequestOptions & Record<string, any>): Promise<any>;
	release(options: RequestOptions & { sid: string }): Promise<any>;
	list(options?: RequestOptions & { sync?: boolean }): Promise<any>;
	countries(options?: RequestOptions & { numberProvider?: string }): Promise<any>;
	services(options?: RequestOptions & { numberProvider?: string; country?: number | string }): Promise<any>;
	prices(options: RequestOptions & { numberProvider?: string; country: number | string; service: string }): Promise<any>;
	availables(options: RequestOptions & { country: string; sms?: boolean; mms?: boolean; voice?: boolean; type?: string }): Promise<any>;
	operators(options?: RequestOptions & { numberProvider?: string; country?: number | string }): Promise<any>;
	resend(options: RequestOptions & { numberProvider?: string; sid: string }): Promise<any>;
	claimToken(options?: RequestOptions & { label?: string; preview?: boolean }): Promise<any>;
	claimSocketUrl(options?: RequestOptions & { label?: string }): Promise<string>;
	downloadApkUrl(): string;
	/** Envanteri süzer (`GET /numbers/items`), cursor sayfalı. */
	search(options?: NumberSearchOptions): Promise<{ success: true; items: NumberItem[]; next_cursor: Cursor | null }>;
	/** `search`'ü sayfalar arasında öğe öğe dolaşır. */
	iterate(options?: NumberSearchOptions): AsyncGenerator<NumberItem, void, undefined>;
	get(options: RequestOptions & { id: string }): Promise<{ success: true; item: NumberItem }>;
	updateMetadata(options: MetadataUpdateOptions & { id: string }): Promise<{ success: true; item: NumberItem }>;
}

// ── Emails ────────────────────────────────────────────────────────────────

export type EmailProviderName = 'gmail' | 'outlook' | 'cloudflare';
export type MailAccountStatus = 'CONNECTED' | 'RENEWING' | 'REAUTH_REQUIRED';

export interface MailAccountItem {
	email: string;
	email_provider: EmailProviderName;
	status: MailAccountStatus;
	last_error: string | null;
	subscription_expires_at: number | null;
	project_key: string | null;
	metadata: Metadata;
	version: number;
	created_at: number;
	updated_at: number;
}

export interface MailAccountSearchOptions extends RequestOptions {
	status?: MailAccountStatus | MailAccountStatus[];
	emailProvider?: EmailProviderName | EmailProviderName[];
	email?: string;
	metadata?: Record<string, string>;
	metadataAbsent?: string | string[];
	limit?: number;
	cursor?: Cursor;
}

export interface EmailsService {
	wait(options?: RequestOptions & {
		emailAccount?: string;
		emailSender?: string;
		timestamp?: number;
		matchRegex?: string;
		codeRegex?: string;
		requireCode?: boolean;
	}): Promise<any>;
	oauthStart(options: RequestOptions & { emailProvider: 'gmail' | 'outlook'; returnUrl: string; clientState: string }): Promise<any>;
	oauthResult(options: RequestOptions & { emailProvider: 'gmail' | 'outlook'; token: string }): Promise<any>;
	accounts(options: RequestOptions & { emailProvider: 'gmail' | 'outlook' }): Promise<any>;
	disconnect(options: RequestOptions & { emailProvider: 'gmail' | 'outlook' | 'cloudflare'; email: string }): Promise<any>;
	/** Projeye atanmış Cloudflare hesabının alan adları (`GET /emails/cloudflare/domains`); hesap atanmamışsa boş. */
	listCloudflareDomains(options?: RequestOptions): Promise<{ success: true; domains: string[] }>;
	/** Cloudflare Email Routing adresini projeye ekler (`POST /emails/cloudflare/accounts`). */
	addCloudflareAddress(options: RequestOptions & { email: string }): Promise<{ success: true; account: MailAccountItem }>;
	/** Tüm provider'ların hesaplarını süzer (`GET /emails/accounts`), cursor sayfalı. */
	searchAccounts(options?: MailAccountSearchOptions): Promise<{ success: true; accounts: MailAccountItem[]; next_cursor: Cursor | null }>;
	iterateAccounts(options?: MailAccountSearchOptions): AsyncGenerator<MailAccountItem, void, undefined>;
	getAccount(options: RequestOptions & { email: string }): Promise<{ success: true; account: MailAccountItem }>;
	updateAccountMetadata(options: MetadataUpdateOptions & { email: string }): Promise<{ success: true; account: MailAccountItem }>;
}

// ── Captchas ──────────────────────────────────────────────────────────────

export interface CaptchasService {
	resolve(options: RequestOptions & { captchaType: string; captchaProvider?: string; [field: string]: any }): Promise<any>;
	solutionValue(data: any): string | null;
}

// ── Webhooks ─────────────────────────────────────────────────────────────

export type WebhookDeliveryStatus = 'pending' | 'succeeded' | 'failed';

export interface WebhookEndpoint {
	id: string;
	url: string;
	description: string | null;
	event_types: string[];
	enabled: boolean;
	disabled_reason: string | null;
	consecutive_failures: number;
	last_success_at: number | null;
	last_failure_at: number | null;
	created_at: number;
	updated_at: number;
	/** Yalnızca `createEndpoint` ve `rotateSecret` yanıtında. */
	secret?: string;
}

export interface WebhookDelivery {
	id: string;
	endpoint_id: string;
	event_id: string;
	event_type: string;
	status: WebhookDeliveryStatus;
	attempt: number;
	next_attempt_at: number | null;
	last_status_code: number | null;
	last_error: string | null;
	created_at: number;
	delivered_at: number | null;
	/** Yalnızca `getDelivery` yanıtında. */
	payload?: WebhookEvent;
}

/** Teslim edilen olay zarfı. `data` olay tipine göre değişir (bkz. servis API.md'leri). */
export interface WebhookEvent<T = any> {
	id: string;
	type: string;
	created_at: number;
	data: T;
}

export interface WebhookEventType {
	type: string;
	description: string;
	opt_in: boolean;
}

export type WebhookHeaders = Headers | Record<string, string | string[] | undefined>;

export interface WebhookVerifyOptions {
	/** Zaman damgası toleransı (saniye, varsayılan 300). */
	toleranceSec?: number;
	/** Testler için şimdiki zaman (saniye). */
	nowSec?: number;
}

export interface WebhooksService {
	eventTypes(options?: RequestOptions): Promise<{ success: true; event_types: WebhookEventType[] }>;
	createEndpoint(options: RequestOptions & {
		url: string;
		eventTypes: string[];
		description?: string;
		enabled?: boolean;
		secret?: string;
	}): Promise<{ success: true; endpoint: WebhookEndpoint }>;
	listEndpoints(options?: RequestOptions): Promise<{ success: true; endpoints: WebhookEndpoint[] }>;
	getEndpoint(options: RequestOptions & { id: string }): Promise<{ success: true; endpoint: WebhookEndpoint }>;
	updateEndpoint(options: RequestOptions & {
		id: string;
		url?: string;
		eventTypes?: string[];
		description?: string | null;
		enabled?: boolean;
	}): Promise<{ success: true; endpoint: WebhookEndpoint }>;
	deleteEndpoint(options: RequestOptions & { id: string }): Promise<{ success: true }>;
	rotateSecret(options: RequestOptions & { id: string }): Promise<{ success: true; endpoint: WebhookEndpoint }>;
	testEndpoint(options: RequestOptions & { id: string }): Promise<{ success: true; delivery_id: string }>;
	listDeliveries(options: RequestOptions & { id: string; status?: WebhookDeliveryStatus; limit?: number; cursor?: Cursor }): Promise<{ success: true; deliveries: WebhookDelivery[]; next_cursor: Cursor | null }>;
	iterateDeliveries(options: RequestOptions & { id: string; status?: WebhookDeliveryStatus; limit?: number }): AsyncGenerator<WebhookDelivery, void, undefined>;
	getDelivery(options: RequestOptions & { id: string }): Promise<{ success: true; delivery: WebhookDelivery }>;
	retryDelivery(options: RequestOptions & { id: string }): Promise<{ success: true }>;
	/** Ağ isteği yapmaz: ham gövde ve başlıklarla imzayı ve zaman damgasını doğrular. */
	verifySignature(rawBody: string, headers: WebhookHeaders, secret: string, options?: WebhookVerifyOptions): Promise<boolean>;
	/** İmzayı doğrular ve olay zarfını döner; geçersizse `ChallengeRequestError`. */
	constructEvent<T = any>(rawBody: string, headers: WebhookHeaders, secret: string, options?: WebhookVerifyOptions): Promise<WebhookEvent<T>>;
}

// ── İstemci ───────────────────────────────────────────────────────────────

/** İstek yaşam döngüsü event'leri (inspector ile aynı alanlar). Hepsi opsiyoneldir. */
export interface RequestObserver {
	on_request?(event: { request_id: string; labels: Record<string, string>; attempt: number; method: string; url: string; headers: Record<string, string>; body?: string }): void;
	on_response?(event: { request_id: string; labels: Record<string, string>; attempt: number; status: number; headers: Record<string, string>; duration_ms: number }): void;
	on_body?(event: { request_id: string; labels: Record<string, string>; attempt: number; raw_body: string; bytes: number; parse_ok: boolean; read_ms: number }): void;
	on_error?(event: { request_id: string; labels: Record<string, string>; attempt: number; phase: 'network' | 'parse' | 'domain'; error: unknown }): void;
	on_settled?(event: { request_id: string; labels: Record<string, string>; method: string; url: string; attempts: number; outcome: 'ok' | 'error'; duration_ms: number; error?: unknown }): void;
}

export interface ClientOptions {
	/** `X-API-Key`; verilmezse (ortam değişkeni olan çalışma zamanlarında) `CLEARANCE_REST_API_KEY`. */
	apiKey?: string;
	/** Varsayılan `https://api.clearance.rest`; verilmezse (ortam değişkeni olan çalışma zamanlarında) `CLEARANCE_REST_URL`. */
	baseUrl?: string;
	/** Servis başına kök URL'i ezer (ör. yerel `wrangler dev`). */
	urls?: { captchas?: string; emails?: string; numbers?: string; webhooks?: string };
	/** `X-Service-Timeout` varsayılanı (ms, varsayılan 120000). */
	timeout?: number;
	/** axios adapter'ı ya da adapter adları (varsayılan `['fetch', 'xhr', 'http']`); transport enjeksiyonu. */
	adapter?: unknown;
	/** İstek yaşam döngüsü event'lerini alır (ör. `@inspector-rest/sdk`'nın `create_inspector(...)` örneği ya da kendi izleme/log gönderiminiz). */
	observer?: RequestObserver;
	/** Tüm isteklerin event'lerine eklenen label'lar. */
	labels?: Record<string, any>;
}

export interface Client {
	captchas: CaptchasService;
	emails: EmailsService;
	numbers: NumbersService;
	webhooks: WebhooksService;
}

export function createClient(options?: ClientOptions): Client;

export type OutcomeRule = [ (data: any, meta?: any) => unknown, (new (data: any, meta: any) => Error) | string ];

/** Bir yanıtı deklaratif kurallarla sınıflandırır: eşleşen kural string ise gövdeyi döner, sınıf ise fırlatır. */
export function resolveOutcome<T = any>(data: T, rules: OutcomeRule[], context?: { service?: string; [key: string]: any }): T;
export function stampRequestId<E extends Error>(error: E, data?: any): E;

/** `webhooks.verifySignature` ile aynı. */
export function verifyWebhookSignature(rawBody: string, headers: WebhookHeaders, secret: string, options?: WebhookVerifyOptions): Promise<boolean>;
/** `webhooks.constructEvent` ile aynı. */
export function constructWebhookEvent<T = any>(rawBody: string, headers: WebhookHeaders, secret: string, options?: WebhookVerifyOptions): Promise<WebhookEvent<T>>;
