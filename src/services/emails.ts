import type { RequestOptions, WaitOptions } from "../http.js";
import { ifMatchHeaders, metadataFilters, paginate, seg, toQueryValue } from "../query.js";
import type {
	Attachment,
	AuthLink,
	AuthLinkDetail,
	AuthLinksQuery,
	AuthLinksResponse,
	CloudflareDomainsResponse,
	CreateAuthLinkRequest,
	CreateAuthLinkResponse,
	CreateCloudflareAccountResponse,
	EmailAccount,
	EmailAccountResponse,
	EmailAccountsQuery,
	EmailAccountsResponse,
	EmailMessage,
	EmailWaitQuery,
	MetadataPatch,
	OAuthProvider,
	OAuthResultResponse,
	OAuthStartQuery,
	OAuthStartResponse,
	RevokeAuthLinkResponse,
} from "../types.js";
import type { ServiceContext } from "./context.js";
import type { UpdateMetadataOptions } from "./numbers.js";

// `Content-Disposition: attachment; filename="a.pdf"` / `filename*=UTF-8''a%20b.pdf` → dosya adı.
function fileNameOf(disposition: string | null): string | null {
	if (!disposition) return null;
	const star = /filename\*\s*=\s*(?:UTF-8|utf-8)''([^;]+)/.exec(disposition);
	if (star?.[1]) {
		try {
			return decodeURIComponent(star[1].trim());
		} catch {
			// kodlaması bozuk; düz filename denenir
		}
	}
	const plain = /filename\s*=\s*(?:"([^"]*)"|([^;]+))/.exec(disposition);
	const value = plain?.[1] ?? plain?.[2];
	return value ? value.trim() : null;
}

export function createEmails({ transport }: ServiceContext) {
	const get = <T>(op: string, path: string, query?: Record<string, string | undefined>, options?: RequestOptions) =>
		transport.json<T>({ method: "GET", path, query, op: `emails.${op}`, options });

	const listAccounts = (query: EmailAccountsQuery = {}, options?: RequestOptions) =>
		get<EmailAccountsResponse>(
			"list_accounts",
			"/emails/accounts",
			{
				status: toQueryValue(query.status),
				email_provider: toQueryValue(query.emailProvider),
				email: query.email,
				metadata_absent: toQueryValue(query.metadataAbsent),
				limit: toQueryValue(query.limit),
				cursor: query.cursor,
				...metadataFilters(query.metadata),
			},
			options,
		);

	const listAuthLinks = (query: AuthLinksQuery = {}, options?: RequestOptions) =>
		get<AuthLinksResponse>("list_auth_links", "/emails/auth-links", { status: toQueryValue(query.status), limit: toQueryValue(query.limit), cursor: query.cursor }, options);

	return {
		/**
		 * Eşleşen en yeni e-postayı bekler; önceden gelmiş e-posta anında döner. Teslim edilen her e-posta bir kez
		 * ücretlendirilir (yanıtta `price` ve `balance`). `codeRegex` eşleşmezse `code: null` döner. Süre dolarsa
		 * `WaitTimeoutError` (`code: "wait_timeout"`) fırlatır.
		 */
		wait: (query: EmailWaitQuery = {}, options?: WaitOptions) =>
			transport.json<EmailMessage>({
				method: "GET",
				path: "/emails/wait",
				query: {
					email_account: query.emailAccount,
					email_sender: query.emailSender,
					timestamp: toQueryValue(query.timestamp),
					match_regex: query.matchRegex,
					code_regex: query.codeRegex,
					mark_as_read: toQueryValue(query.markAsRead),
				},
				op: "emails.wait",
				wait: true,
				options,
			}),

		/** Ek dosyayı indirir (`key`, `wait` yanıtındaki `attachments[].key`). */
		getAttachment: async (key: string, options?: RequestOptions): Promise<Attachment> => {
			const result = await transport.binary({ method: "GET", path: `/emails/attachments/${seg(key, "key")}`, op: "emails.get_attachment", options });
			return { data: result.data, contentType: result.contentType, fileName: fileNameOf(result.contentDisposition) };
		},

		/** Projenin Gmail, Outlook ve Cloudflare adresleri (cursor sayfalı). */
		listAccounts,

		/** `listAccounts`'u sayfalar arasında hesap hesap dolaşır. */
		iterateAccounts: (query: EmailAccountsQuery = {}, options?: RequestOptions): AsyncGenerator<EmailAccount, void, undefined> =>
			paginate(async (cursor) => {
				const page = await listAccounts({ ...query, cursor }, options);
				return { items: page.accounts, next_cursor: page.next_cursor };
			}, query.cursor),

		/** Tek hesap (e-posta adresiyle). */
		getAccount: (email: string, options?: RequestOptions) =>
			get<EmailAccountResponse>("get_account", `/emails/accounts/${seg(email, "email")}`, undefined, options),

		/** Metadata'yı JSON Merge Patch (RFC 7396) ile günceller; `null` anahtarı siler. */
		updateAccountMetadata: (email: string, metadata: MetadataPatch, options: UpdateMetadataOptions = {}) =>
			transport.json<EmailAccountResponse>({
				method: "PATCH",
				path: `/emails/accounts/${seg(email, "email")}`,
				body: { metadata },
				headers: ifMatchHeaders(options.ifMatch),
				op: "emails.update_account_metadata",
				options,
			}),

		/** Hesabın bağlantısını koparır. */
		disconnectAccount: (email: string, options?: RequestOptions) =>
			transport.json<{ success: true }>({ method: "POST", path: `/emails/accounts/${seg(email, "email")}/disconnect`, op: "emails.disconnect_account", options }),

		/** Posta kutusu bağlama akışını başlatır; kullanıcının tarayıcısını dönen `authorize_url`'e yönlendirin. */
		oauthStart: (provider: OAuthProvider, query: OAuthStartQuery, options?: RequestOptions) =>
			get<OAuthStartResponse>(
				"oauth_start",
				`/emails/${seg(provider, "provider")}/oauth/start`,
				{ return_url: query.returnUrl, client_state: query.clientState },
				options,
			),

		/** Dönüşteki `result_token` ile bağlantı sonucunu okur (tek kullanımlık, 10 dakika geçerli). */
		oauthResult: (provider: OAuthProvider, token: string, options?: RequestOptions) =>
			get<OAuthResultResponse>("oauth_result", `/emails/${seg(provider, "provider")}/oauth/result`, { token }, options),

		/** Adres açılabilecek Cloudflare alan adları. */
		cloudflareDomains: (options?: RequestOptions) => get<CloudflareDomainsResponse>("cloudflare_domains", "/emails/cloudflare/domains", undefined, options),

		/** Alan adı üzerinde yeni bir adres açar. */
		createCloudflareAccount: (email: string, options?: RequestOptions) =>
			transport.json<CreateCloudflareAccountResponse>({ method: "POST", path: "/emails/cloudflare/accounts", body: { email }, op: "emails.create_cloudflare_account", options }),

		/** Yetkilendirme linki oluşturur (ücretsiz). */
		createAuthLink: (request: CreateAuthLinkRequest = {}, options?: RequestOptions) =>
			transport.json<CreateAuthLinkResponse>({
				method: "POST",
				path: "/emails/auth-links",
				body: {
					expires_in: request.expiresIn,
					max_uses: request.maxUses,
					providers: request.providers,
					locale: request.locale,
					return_url: request.returnUrl,
					metadata: request.metadata,
					branding: request.branding,
				},
				op: "emails.create_auth_link",
				options,
			}),

		listAuthLinks,

		iterateAuthLinks: (query: AuthLinksQuery = {}, options?: RequestOptions): AsyncGenerator<AuthLink, void, undefined> =>
			paginate(async (cursor) => {
				const page = await listAuthLinks({ ...query, cursor }, options);
				return { items: page.links, next_cursor: page.next_cursor };
			}, query.cursor),

		/** Tek link; ek olarak `uses` (bağlanan posta kutuları) döner. */
		getAuthLink: (id: string, options?: RequestOptions) => get<AuthLinkDetail>("get_auth_link", `/emails/auth-links/${seg(id)}`, undefined, options),

		/** Linki iptal eder (`revoked_at`); bağlanmış hesaplar bağlı kalır. */
		revokeAuthLink: (id: string, options?: RequestOptions) =>
			transport.json<RevokeAuthLinkResponse>({ method: "DELETE", path: `/emails/auth-links/${seg(id)}`, op: "emails.revoke_auth_link", options }),
	};
}

export type EmailsService = ReturnType<typeof createEmails>;
