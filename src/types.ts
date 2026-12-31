// Genel API tipleri. Üretilen `generated/openapi.ts` (OpenAPI belgesinden) üzerine kurulu, elle
// düzenlenmiş temiz bir yüzeydir. Yanıtlar API ile birebir aynıdır (alan adları snake_case). Metod parametreleri
// camelCase'tir (`phoneNumber`, `maxPrice`) ve istekte snake_case'e çevrilir; yalnızca `captchas.resolve` gövdesi
// (tipe özgü alanlar) ve `createAuthLink`'in `branding` nesnesi API'deki adlarla verilir.
import type { components, paths } from "./generated/openapi.js";
import type { Csv } from "./query.js";

/** OpenAPI'deki adlandırılmış bileşenler. */
type Schemas = components["schemas"];

type Op<P extends keyof paths, M extends keyof paths[P]> = paths[P][M];
type Json<T> = T extends { content: { "application/json": infer B } } ? B : never;

/** Bir ucun 2xx başarı gövdesi (`success: true`); başarısızlık varyantları hariç. */
export type SuccessBody<P extends keyof paths, M extends keyof paths[P]> = Op<P, M> extends { responses: infer R }
	? Extract<Json<R[Extract<keyof R, 200 | 201 | 202>]>, { success: true }>
	: never;

/** Bir ucun JSON istek gövdesi. */
export type RequestBody<P extends keyof paths, M extends keyof paths[P]> = Op<P, M> extends { requestBody: infer B } ? Json<NonNullable<B>> : never;

/** Bir ucun sorgu parametreleri (OpenAPI'deki haliyle). */
export type QueryParams<P extends keyof paths, M extends keyof paths[P]> = Op<P, M> extends { parameters: { query?: infer Q } } ? NonNullable<Q> : never;

/** JSON Merge Patch (RFC 7396) gövdesi: `null` anahtarı siler. */
export type MetadataPatch = Record<string, unknown>;

// ── Numbers ──────────────────────────────────────────────────────────────

export type NumberItem = Schemas["NumberItem"];
export type NumberType = NumberItem["type"];
export type NumberStatus = NumberItem["status"];
export type RentableNumberType = RequestBody<"/numbers/rent", "post">["type"];
export type LineType = NonNullable<RequestBody<"/numbers/rent", "post">["line_type"]>;

export interface CatalogCountriesQuery {
	type: RentableNumberType;
}
export type CatalogCountriesResponse = SuccessBody<"/numbers/catalog/countries", "get">;
export interface CatalogServicesQuery {
	country?: string;
	/** Adında ya da kodunda geçen servisler (büyük-küçük harf duyarsız). */
	q?: string;
}
export type CatalogServicesResponse = SuccessBody<"/numbers/catalog/services", "get">;
export interface CatalogOperatorsQuery {
	country: string;
}
export type CatalogOperatorsResponse = SuccessBody<"/numbers/catalog/operators", "get">;
export interface CatalogPricesQuery {
	type: RentableNumberType;
	country: string;
	/** `temporary` için zorunlu. */
	service?: string;
	lineType?: LineType;
}
export type CatalogPricesResponse = SuccessBody<"/numbers/catalog/prices", "get">;
export interface CatalogAvailableQuery {
	country: string;
	lineType?: LineType;
	areaCode?: string;
	contains?: string;
	mms?: boolean;
	voice?: boolean;
}
export type CatalogAvailableResponse = SuccessBody<"/numbers/catalog/available", "get">;

/** `numbers.rent` parametreleri. `temporary` için `service` zorunludur. */
export interface RentNumberRequest {
	type: RentableNumberType;
	/** ISO 3166-1 alpha-2. */
	country: string;
	/** Hedef servis kodu (`temporary`). */
	service?: string;
	operator?: string;
	/** Kiralanacak numara (E.164, `monthly`). */
	phoneNumber?: string;
	lineType?: LineType;
	/** Kabul edilen en yüksek fiyat (USD). Katalog fiyatından düşükse `max_price_too_low`; `temporary` kiralamada katalog fiyatı önce denenir, yüksek fiyatlar yalnızca bu değere kadar; verilmezse tavan katalog fiyatının yaklaşık 2 katıdır. */
	maxPrice?: number;
	/** Numaraya yazılan metadata. */
	metadata?: Record<string, unknown>;
}
export type RentNumberResponse = SuccessBody<"/numbers/rent", "post">;

/** `numbers.listItems` sorgusu. `status`, `type` ve `capability` dizi olarak da verilebilir. */
export interface NumberItemsQuery {
	limit?: number;
	cursor?: string;
	status?: Csv<NumberStatus>;
	type?: Csv<NumberType>;
	capability?: Csv;
	phoneNumber?: string;
	/** Üst seviye metadata anahtarı değeri verilen string'e eşit olanlar (`metadata.<anahtar>=<değer>` olarak gider). */
	metadata?: Record<string, string | number | boolean>;
	/** Bu metadata anahtarlarını taşımayanlar. */
	metadataAbsent?: Csv;
}
export type NumberItemsResponse = SuccessBody<"/numbers/items", "get">;
export type NumberItemResponse = SuccessBody<"/numbers/items/{id}", "get">;
export type ReleaseNumberResponse = SuccessBody<"/numbers/items/{id}/release", "post">;

/** `numbers.waitForSms` sorgusu. */
export interface SmsWaitQuery {
	/** Alıcı numara (E.164). */
	number: string;
	sender?: string;
	/** Bu andan sonra gelen mesajlar (saniye, milisaniye ya da mikrosaniye; `Date` verilebilir). */
	timestamp?: string | number | Date;
	matchRegex?: string;
	/** Gövdeden kod çıkarır (ilk yakalama grubu, yoksa tüm eşleşme) → `code`; eşleşme yoksa `code: null`. */
	codeRegex?: string;
	/** `true` ise istek beklerken gelen SMS telefonda okundu işaretlenir (yalnızca cihaz numaraları; varsayılan `false`). */
	markAsRead?: boolean;
}
export type SmsMessage = SuccessBody<"/numbers/sms/wait", "get">;
export type SmsMarkAsReadState = NonNullable<SmsMessage["mark_as_read"]>;

/** `numbers.deviceClaim` ve `numbers.deviceClaimTicket` parametreleri. */
export interface DeviceClaimRequest {
	/** Bağlanan numaraya projede gösterilecek etiket. */
	label?: string;
}
export type DeviceClaimResponse = SuccessBody<"/numbers/device/claim/rest", "post">;
export type DeviceClaimTicketResponse = SuccessBody<"/numbers/device/claim/ticket", "post">;

// ── Emails ───────────────────────────────────────────────────────────────

export type EmailAccount = Schemas["EmailAccount"];
export type EmailProvider = EmailAccount["email_provider"];
export type EmailAccountStatus = EmailAccount["status"];
export type OAuthProvider = "gmail" | "outlook";

/** `emails.wait` sorgusu. */
export interface EmailWaitQuery {
	/** Yalnızca bu alıcı adrese gelenler. Hesabın `email`'i kutunun bütün e-postalarını, alias yalnızca kendisine geleni eşleştirir. */
	emailAccount?: string;
	/** Yalnızca bu göndericiden gelenler. */
	emailSender?: string;
	/** Bu andan (dahil) sonra gelenler (saniye, milisaniye ya da mikrosaniye; `Date` verilebilir). */
	timestamp?: string | number | Date;
	matchRegex?: string;
	/** Metinden kod çıkarır (ilk yakalama grubu, yoksa tüm eşleşme) → `code`; eşleşme yoksa `code: null`. */
	codeRegex?: string;
	/** `true` ise e-posta yanıttan sonra okundu işaretlenir (varsayılan `false`). */
	markAsRead?: boolean;
}
export type EmailMessage = SuccessBody<"/emails/wait", "get">;
export type MarkAsReadState = NonNullable<EmailMessage["mark_as_read"]>;

/** `emails.getAttachment` sonucu. */
export interface Attachment {
	data: Uint8Array;
	contentType: string | null;
	/** `Content-Disposition` başlığından çıkarılan dosya adı. */
	fileName: string | null;
}

export interface EmailAccountsQuery {
	status?: Csv<EmailAccountStatus>;
	emailProvider?: Csv<EmailProvider>;
	/** Tam eşleşme (büyük / küçük harfe duyarsız): hesabın adresi, o adresle hesap yoksa alias. */
	email?: string;
	metadata?: Record<string, string | number | boolean>;
	metadataAbsent?: Csv;
	limit?: number;
	cursor?: string;
}
export type EmailAccountsResponse = SuccessBody<"/emails/accounts", "get">;
export type EmailAccountResponse = SuccessBody<"/emails/accounts/{email}", "get">;

export interface OAuthStartQuery {
	/** Kullanıcının döneceği adres; origin'i projenin izinli dönüş origin'lerinde olmalı. */
	returnUrl: string;
	/** Dönüşte aynen geri verilen opak değer (≤ 255 karakter). */
	clientState?: string;
}
export type OAuthStartResponse = SuccessBody<"/emails/{email_provider}/oauth/start", "get">;
export type OAuthResultResponse = SuccessBody<"/emails/{email_provider}/oauth/result", "get">;

export type CloudflareDomainsResponse = SuccessBody<"/emails/cloudflare/domains", "get">;
export type CreateCloudflareAccountResponse = SuccessBody<"/emails/cloudflare/accounts", "post">;

export type AuthLink = Schemas["AuthLink"];
export type AuthLinkStatus = AuthLink["status"];
export interface CreateAuthLinkRequest {
	/** Saniye; varsayılan 7 gün, en az 1 saat, en çok 30 gün. */
	expiresIn?: number;
	/** Bağlanabilecek posta kutusu sayısı; varsayılan 1, `0` = sınırsız. */
	maxUses?: number;
	providers?: OAuthProvider[];
	returnUrl?: string;
	/** Bağlanan her posta kutusunun metadata'sına yazılır. */
	metadata?: Record<string, unknown>;
	/** Projenin varsayılan branding'ini alan alan ezer (API'deki adlarla: `name`, `logo_url`, `description`, `primary_color`). */
	branding?: NonNullable<RequestBody<"/emails/auth-links", "post">["branding"]>;
}
export type CreateAuthLinkResponse = SuccessBody<"/emails/auth-links", "post">;
export type AuthLinkDetail = SuccessBody<"/emails/auth-links/{id}", "get">;
export interface AuthLinksQuery {
	status?: Csv<AuthLinkStatus>;
	limit?: number;
	cursor?: string;
}
export type AuthLinksResponse = SuccessBody<"/emails/auth-links", "get">;
export type RevokeAuthLinkResponse = SuccessBody<"/emails/auth-links/{id}", "delete">;

// ── Captchas ─────────────────────────────────────────────────────────────

/** `captchas.resolve` isteği: `type` ile ayrışan kapalı nesneler (tanımsız alan `validation_error` olur). */
export type CaptchaResolveRequest = RequestBody<"/captchas/resolve", "post">;
export type CaptchaType = CaptchaResolveRequest["type"];
type CaptchaResolveBody = SuccessBody<"/captchas/resolve", "post">;
export type CaptchaMode = NonNullable<CaptchaResolveBody["mode"]>;
export type CaptchaSolution = NonNullable<CaptchaResolveBody["solution"]>;
/**
 * `captchas.resolve` yanıtı; kendi `status` alanını taşır: `solved` (`solution` dolu, ücretlendirilir), `failed`
 * (`error`; ücretsiz) ya da `timeout` (bekleme süresi doldu; ücretsiz). Yalnızca HTTP hatası ve hata zarfı fırlatır.
 */
export type CaptchaResolveResponse = ResolveVariants<CaptchaResolveBody>;
/** `type` ile ayrışan her yanıt varyantı için `status`'a göre daraltılmış üç hâl; `type` daraltılınca `solution` o tipin çözümüne iner. */
type ResolveVariants<B> = B extends { solution?: infer S }
	?
			| (Omit<B, "status" | "solution" | "error"> & { status: "solved"; solution: NonNullable<S> })
			| (Omit<B, "status" | "solution" | "error"> & { status: "failed"; error: { code: string; message: string } })
			| (Omit<B, "status" | "solution" | "error"> & { status: "timeout" })
	: never;
export type CaptchaTypesResponse = SuccessBody<"/captchas/types", "get">;
export type CaptchaTypeInfo = CaptchaTypesResponse["types"][number];

// ── Webhooks ─────────────────────────────────────────────────────────────

export type WebhookEndpoint = Schemas["WebhookEndpoint"];
export type WebhookEndpointWithSecret = Schemas["WebhookEndpointWithSecret"];
export type WebhookDelivery = Schemas["WebhookDelivery"];
/** Teslim kaydı ve gönderilen olay zarfı; `payload` olay kataloğuna göre `type` ile daralır. */
export type WebhookDeliveryDetail = Omit<Schemas["WebhookDeliveryDetail"], "payload"> & { payload: WebhookEvent };
export type WebhookEventTypesResponse = SuccessBody<"/webhooks/event-types", "get">;
export interface CreateWebhookEndpointRequest {
	/** `https` adresi (yalnızca localhost için `http`). */
	url: string;
	/** Tam ad, `number.*`, `email_account.*`, `balance.*` ya da `*`. */
	eventTypes: string[];
	description?: string | null;
	enabled?: boolean;
	/** 16–128 karakter; verilmezse sunucu üretir. */
	secret?: string;
}
export interface UpdateWebhookEndpointRequest {
	url?: string;
	eventTypes?: string[];
	description?: string | null;
	/** `true` otomatik devre dışı kalmış endpoint'i yeniden etkinleştirir. */
	enabled?: boolean;
}
export type DeliveryStatus = WebhookDelivery["status"];
export interface WebhookDeliveriesQuery {
	status?: DeliveryStatus;
	limit?: number;
	cursor?: string;
}

/** Gelen webhook olay zarfı. */
export interface WebhookEventEnvelope<Type extends string, Data> {
	id: string;
	type: Type;
	created_at: string;
	data: Data;
}

type EmailAccountRef = EmailAccount | Pick<EmailAccount, "id" | "email" | "email_provider" | "metadata" | "metadata_version">;

/** Olay kataloğu: tipe göre `data` şekilleri. `number.sms_received` ve `email.received` yalnızca adıyla abone olunursa gelir. */
export interface WebhookEventMap {
	"number.rented": { number: NumberItem; price: number };
	"number.assigned": { number: NumberItem };
	"number.unassigned": { number: NumberItem; reason: string };
	"number.status_changed": { number: NumberItem; previous_status: NumberStatus | null; status: NumberStatus; status_reason: string | null };
	"number.metadata_updated": { number: NumberItem; previous_version: number };
	"number.renewal_failed": { number: NumberItem; reason: "insufficient_balance" | "spend_limit_exceeded"; required: number; balance: number };
	"number.sms_received": { number_id: string; phone_number: string; from: string; to: string; body: string; received_at: string; message_id: string };
	"email_account.status_changed": {
		account: EmailAccountRef;
		previous_status: EmailAccountStatus | "DISCONNECTED" | null;
		status: EmailAccountStatus | "DISCONNECTED";
		last_error: string | null;
	};
	"email_account.assigned": { account: EmailAccountRef };
	"email_account.unassigned": { account: EmailAccountRef; reason: "disconnected" | "moved" };
	"email_account.connected": { account: EmailAccountRef; auth_link_id: string | null; metadata: Record<string, unknown> };
	"email_account.metadata_updated": { account: EmailAccountRef; previous_version: number };
	"email.received": {
		id: string;
		message_id: string | null;
		to: string | null;
		from: string;
		subject: string;
		received_at: string;
		has_attachments: boolean;
		text_preview: string;
		account: EmailAccountRef;
	};
	/** Takım bakiyesi takımın düşük bakiye eşiğinin altına indi. Her düşüşte bir kez gelir; bakiye eşiğe ya da üstüne çıkınca yeniden silahlanır. */
	"balance.low": { team_id: string; balance: number; threshold: number; currency: "USD" };
	"webhook.test": Record<string, unknown>;
}

export type WebhookEventType = keyof WebhookEventMap;

/** `constructEvent` / `verifySignature` ile doğrulanmış olay; `type` ile daraltılabilir. */
export type WebhookEvent = { [K in WebhookEventType]: WebhookEventEnvelope<K, WebhookEventMap[K]> }[WebhookEventType];

// ── Account ──────────────────────────────────────────────────────────────

export type Balance = SuccessBody<"/account/balance", "get">;
