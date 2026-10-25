import type { RequestOptions } from "../http.js";
import { paginate, seg, toQueryValue } from "../query.js";
import type {
	CreateWebhookEndpointRequest,
	UpdateWebhookEndpointRequest,
	WebhookDeliveriesQuery,
	WebhookDelivery,
	WebhookDeliveryDetail,
	WebhookEndpoint,
	WebhookEndpointWithSecret,
	WebhookEventTypesResponse,
} from "../types.js";
import { constructEvent, signWebhookPayload, verifySignature } from "../webhook-signature.js";
import type { ServiceContext } from "./context.js";

export function createWebhooks({ transport }: ServiceContext) {
	const listDeliveries = (id: string, query: WebhookDeliveriesQuery = {}, options?: RequestOptions) =>
		transport.json<{ success: true; deliveries: WebhookDelivery[]; next_cursor: string | null }>({
			method: "GET",
			path: `/webhooks/endpoints/${seg(id)}/deliveries`,
			query: { status: query.status, limit: toQueryValue(query.limit), cursor: query.cursor },
			op: "webhooks.list_deliveries",
			options,
		});

	return {
		/** Abone olunabilir olay tipleri (`opt_in` olanlar yalnızca adıyla abone olunursa gelir). */
		eventTypes: (options?: RequestOptions) =>
			transport.json<WebhookEventTypesResponse>({ method: "GET", path: "/webhooks/event-types", op: "webhooks.event_types", options }),

		/** Projenin endpoint'leri (`secret` dönmez). */
		listEndpoints: (options?: RequestOptions) =>
			transport.json<{ success: true; endpoints: WebhookEndpoint[] }>({ method: "GET", path: "/webhooks/endpoints", op: "webhooks.list_endpoints", options }),

		/** Endpoint oluşturur. Yanıttaki `endpoint.secret` yalnızca burada ve `rotateSecret`'ta döner. */
		createEndpoint: (request: CreateWebhookEndpointRequest, options?: RequestOptions) =>
			transport.json<{ success: true; endpoint: WebhookEndpointWithSecret }>({
				method: "POST",
				path: "/webhooks/endpoints",
				body: {
					url: request.url,
					event_types: request.eventTypes,
					description: request.description,
					enabled: request.enabled,
					secret: request.secret,
				},
				op: "webhooks.create_endpoint",
				options,
			}),

		getEndpoint: (id: string, options?: RequestOptions) =>
			transport.json<{ success: true; endpoint: WebhookEndpoint }>({ method: "GET", path: `/webhooks/endpoints/${seg(id)}`, op: "webhooks.get_endpoint", options }),

		/** Yalnızca verilen alanlar gönderilir. `enabled: true` otomatik devre dışı kalmış endpoint'i yeniden etkinleştirir. */
		updateEndpoint: (id: string, request: UpdateWebhookEndpointRequest, options?: RequestOptions) =>
			transport.json<{ success: true; endpoint: WebhookEndpoint }>({
				method: "PATCH",
				path: `/webhooks/endpoints/${seg(id)}`,
				body: { url: request.url, event_types: request.eventTypes, description: request.description, enabled: request.enabled },
				op: "webhooks.update_endpoint",
				options,
			}),

		/** Endpoint'i siler; teslim kayıtları saklanır. */
		deleteEndpoint: (id: string, options?: RequestOptions) =>
			transport.json<{ success: true }>({ method: "DELETE", path: `/webhooks/endpoints/${seg(id)}`, op: "webhooks.delete_endpoint", options }),

		/** Yeni imza anahtarı üretir; eski anahtar hemen geçersiz olur. */
		rotateSecret: (id: string, options?: RequestOptions) =>
			transport.json<{ success: true; endpoint: WebhookEndpointWithSecret }>({
				method: "POST",
				path: `/webhooks/endpoints/${seg(id)}/rotate-secret`,
				op: "webhooks.rotate_secret",
				options,
			}),

		/** Endpoint'e `webhook.test` olayı gönderir; `delivery_id` döner. */
		testEndpoint: (id: string, options?: RequestOptions) =>
			transport.json<{ success: true; delivery_id: string }>({ method: "POST", path: `/webhooks/endpoints/${seg(id)}/test`, op: "webhooks.test_endpoint", options }),

		/** Endpoint'in teslim kayıtları, en yeni önce (cursor sayfalı). */
		listDeliveries,

		/** `listDeliveries`'i sayfalar arasında teslim teslim dolaşır. */
		iterateDeliveries: (id: string, query: WebhookDeliveriesQuery = {}, options?: RequestOptions): AsyncGenerator<WebhookDelivery, void, undefined> =>
			paginate(async (cursor) => {
				const page = await listDeliveries(id, { ...query, cursor }, options);
				return { items: page.deliveries, next_cursor: page.next_cursor };
			}, query.cursor),

		/** Tek teslim; gönderilen olayın `payload`'ını içerir. */
		getDelivery: (id: string, options?: RequestOptions) =>
			transport.json<{ success: true; delivery: WebhookDeliveryDetail }>({ method: "GET", path: `/webhooks/deliveries/${seg(id)}`, op: "webhooks.get_delivery", options }),

		/** Başarısız (`failed`) bir teslimi yeniden kuyruğa alır. */
		retryDelivery: (id: string, options?: RequestOptions) =>
			transport.json<{ success: true }>({ method: "POST", path: `/webhooks/deliveries/${seg(id)}/retry`, op: "webhooks.retry_delivery", options }),

		// Ağ isteği yapmayan imza yardımcıları (bkz. webhook-signature.ts).
		verifySignature,
		constructEvent,
		signPayload: signWebhookPayload,
	};
}

export type WebhooksService = ReturnType<typeof createWebhooks>;
