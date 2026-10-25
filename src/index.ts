// Genel giriş (Node ≥ 20, Cloudflare Workers, tarayıcı).
//
//   import { createClient } from "@clearance-rest/sdk";
//   const client = createClient({ apiKey: "cr_live_..." });
//   const { item } = await client.numbers.rent({ type: "temporary", country: "GB", service: "tg" });
//
// Ortam değişkenleri (`CLEARANCE_REST_API_KEY`, `CLEARANCE_REST_BASE_URL`) yalnızca bu dosyada, `process`
// varsa okunur; Workers'ta secret'lar istek başına binding'den gelir ve istemci `createClient` ile kurulur.
// Tembel varsayılan istemci (`numbers`, `emails`, `captchas`, `webhooks`, `account`) ilk kullanımda kurulur.
import { createClientCore } from "./client.js";
import type { Client, ClientOptions } from "./client.js";

const env = (name: string): string | undefined => {
	const value = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.[name];
	return value || undefined;
};

/** `apiKey` ve `baseUrl` verilmezse `CLEARANCE_REST_API_KEY` / `CLEARANCE_REST_BASE_URL` kullanılır. */
export function createClient(options: ClientOptions = {}): Client {
	return createClientCore({
		...options,
		apiKey: options.apiKey ?? env("CLEARANCE_REST_API_KEY"),
		baseUrl: options.baseUrl ?? env("CLEARANCE_REST_BASE_URL"),
	});
}

let shared: Client | undefined;

/** Ortam değişkenleriyle yapılandırılan paylaşılan istemci (ilk çağrıda kurulur). */
export function defaultClient(): Client {
	shared ??= createClient();
	return shared;
}

const lazy = <K extends keyof Client>(name: K): Client[K] =>
	new Proxy({} as Client[K], {
		get: (_target, property) => (defaultClient()[name] as Record<string | symbol, unknown>)[property],
		has: (_target, property) => property in defaultClient()[name],
		ownKeys: () => Reflect.ownKeys(defaultClient()[name]),
		getOwnPropertyDescriptor: (_target, property) => {
			const descriptor = Reflect.getOwnPropertyDescriptor(defaultClient()[name], property);
			return descriptor && { ...descriptor, configurable: true };
		},
	});

export const numbers: Client["numbers"] = lazy("numbers");
export const emails: Client["emails"] = lazy("emails");
export const captchas: Client["captchas"] = lazy("captchas");
export const webhooks: Client["webhooks"] = lazy("webhooks");
export const account: Client["account"] = lazy("account");

export { verifySignature as verifyWebhookSignature, constructEvent as constructWebhookEvent, signWebhookPayload } from "./webhook-signature.js";
export type { HeadersLike, VerifyOptions } from "./webhook-signature.js";

export * from "./errors.js";
export * from "./types.js";
export type { Client, ClientOptions } from "./client.js";
export type { RequestOptions, WaitOptions } from "./http.js";
export type { UpdateMetadataOptions } from "./services/numbers.js";
export type { Csv } from "./query.js";
export type {
	Inspector,
	InspectorBodyEvent,
	InspectorErrorEvent,
	InspectorLabels,
	InspectorRequestEvent,
	InspectorResponseEvent,
	InspectorSettledEvent,
} from "./inspector.js";
export type { NumbersService } from "./services/numbers.js";
export type { EmailsService } from "./services/emails.js";
export type { CaptchasService } from "./services/captchas.js";
export type { WebhooksService } from "./services/webhooks.js";
export type { AccountService } from "./services/account.js";
