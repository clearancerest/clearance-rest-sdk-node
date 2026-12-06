import type { RequestOptions, WaitOptions } from "../http.js";
import { ifMatchHeaders, metadataFilters, paginate, seg, toQueryValue } from "../query.js";
import type {
	CatalogAvailableQuery,
	CatalogAvailableResponse,
	CatalogCountriesQuery,
	CatalogCountriesResponse,
	CatalogOperatorsQuery,
	CatalogOperatorsResponse,
	CatalogPricesQuery,
	CatalogPricesResponse,
	CatalogServicesQuery,
	CatalogServicesResponse,
	DeviceClaimRequest,
	DeviceClaimResponse,
	DeviceClaimTicketResponse,
	MetadataPatch,
	NumberItem,
	NumberItemResponse,
	NumberItemsQuery,
	NumberItemsResponse,
	ReleaseNumberResponse,
	RentNumberRequest,
	RentNumberResponse,
	SmsMessage,
	SmsWaitQuery,
} from "../types.js";
import type { ServiceContext } from "./context.js";

/** Metadata güncellemesi için `If-Match` ile iyimser eşzamanlılık. */
export interface UpdateMetadataOptions extends RequestOptions {
	/** `metadata_version` değeri (ya da `"*"`). Sürüm uyuşmazsa `PreconditionFailedError` fırlar. */
	ifMatch?: number | string;
}

type Query = Record<string, string | undefined>;

export function createNumbers({ transport }: ServiceContext) {
	const get = <T>(op: string, path: string, query?: Query, options?: RequestOptions) =>
		transport.json<T>({ method: "GET", path, query, op: `numbers.${op}`, options });

	function itemsQuery(query: NumberItemsQuery): Query {
		return {
			limit: toQueryValue(query.limit),
			cursor: query.cursor,
			status: toQueryValue(query.status),
			type: toQueryValue(query.type),
			capability: toQueryValue(query.capability),
			phone_number: query.phoneNumber,
			metadata_absent: toQueryValue(query.metadataAbsent),
			...metadataFilters(query.metadata),
		};
	}

	const listItems = (query: NumberItemsQuery = {}, options?: RequestOptions) => get<NumberItemsResponse>("list_items", "/numbers/items", itemsQuery(query), options);

	return {
		/** Numara tipi için ülkeler (`GET /numbers/catalog/countries`). */
		catalogCountries: (query: CatalogCountriesQuery, options?: RequestOptions) =>
			get<CatalogCountriesResponse>("catalog_countries", "/numbers/catalog/countries", { type: query.type }, options),

		/** `temporary` numaralar için hedef servisler; `q` adında ya da kodunda geçenleri süzer (büyük-küçük harf duyarsız). */
		catalogServices: (query: CatalogServicesQuery = {}, options?: RequestOptions) =>
			get<CatalogServicesResponse>("catalog_services", "/numbers/catalog/services", { country: query.country, q: query.q }, options),

		/** Ülkedeki operatörler. */
		catalogOperators: (query: CatalogOperatorsQuery, options?: RequestOptions) =>
			get<CatalogOperatorsResponse>("catalog_operators", "/numbers/catalog/operators", { country: query.country }, options),

		/** Müşteriye uygulanan fiyat (USD); stok yoksa `price.price` `null`. */
		catalogPrices: (query: CatalogPricesQuery, options?: RequestOptions) =>
			get<CatalogPricesResponse>(
				"catalog_prices",
				"/numbers/catalog/prices",
				{ type: query.type, country: query.country, service: query.service, line_type: query.lineType },
				options,
			),

		/** `monthly` için kiralanabilir numaralar. */
		catalogAvailable: (query: CatalogAvailableQuery, options?: RequestOptions) =>
			get<CatalogAvailableResponse>(
				"catalog_available",
				"/numbers/catalog/available",
				{
					country: query.country,
					line_type: query.lineType,
					area_code: query.areaCode,
					contains: query.contains,
					mms: toQueryValue(query.mms),
					voice: toQueryValue(query.voice),
				},
				options,
			),

		/**
		 * Numara kiralar (`type: "temporary" | "monthly"`). Ücretlidir; yanıtta `price` ve `balance` bulunur.
		 * Otomatik yeniden deneme yoktur.
		 */
		rent: (request: RentNumberRequest, options?: RequestOptions) =>
			transport.json<RentNumberResponse>({
				method: "POST",
				path: "/numbers/rent",
				body: {
					type: request.type,
					country: request.country,
					service: request.service,
					operator: request.operator,
					phone_number: request.phoneNumber,
					line_type: request.lineType,
					max_price: request.maxPrice,
					metadata: request.metadata,
				},
				op: "numbers.rent",
				options,
			}),

		/** Projenin numaraları (cursor sayfalı). Bir sayfa `limit`'ten az öğeyle gelebilir; `next_cursor` doluysa liste bitmemiştir. */
		listItems,

		/** `listItems`'ı sayfalar arasında numara numara dolaşır. */
		iterateItems: (query: NumberItemsQuery = {}, options?: RequestOptions): AsyncGenerator<NumberItem, void, undefined> =>
			paginate(async (cursor) => {
				const page = await listItems({ ...query, cursor }, options);
				return { items: page.items, next_cursor: page.next_cursor };
			}, query.cursor),

		/** Tek numara. */
		getItem: (id: string, options?: RequestOptions) => get<NumberItemResponse>("get_item", `/numbers/items/${seg(id)}`, undefined, options),

		/** Metadata'yı JSON Merge Patch (RFC 7396) ile günceller; `null` anahtarı siler. */
		updateItemMetadata: (id: string, metadata: MetadataPatch, options: UpdateMetadataOptions = {}) =>
			transport.json<NumberItemResponse>({
				method: "PATCH",
				path: `/numbers/items/${seg(id)}`,
				body: { metadata },
				headers: ifMatchHeaders(options.ifMatch),
				op: "numbers.update_item_metadata",
				options,
			}),

		/** Numarayı bırakır; `temporary` numarada SMS gelmediyse ücret iade edilir (`refunded`). */
		releaseItem: (id: string, options?: RequestOptions) =>
			transport.json<ReleaseNumberResponse>({ method: "POST", path: `/numbers/items/${seg(id)}/release`, op: "numbers.release_item", options }),

		/** `temporary` numara için SMS'i yeniden ister (ücretsiz). */
		resendItem: (id: string, options?: RequestOptions) =>
			transport.json<{ success: true }>({ method: "POST", path: `/numbers/items/${seg(id)}/resend`, op: "numbers.resend_item", options }),

		/**
		 * Cihaz numarası bağlamak için tek kullanımlık (30 sn) QR token'ı üretir (`POST /numbers/device/claim/rest`). Yanıttaki
		 * `qr_payload` Android uygulamasında taranır; `apk_url` uygulamanın indirme adresidir.
		 */
		deviceClaim: (request: DeviceClaimRequest = {}, options?: RequestOptions) =>
			transport.json<DeviceClaimResponse>({ method: "POST", path: "/numbers/device/claim/rest", body: { label: request.label }, op: "numbers.device_claim", options }),

		/**
		 * Canlı bağlama oturumu için tek kullanımlık (60 sn) bilet üretir (`POST /numbers/device/claim/ticket`). Tarayıcı
		 * `/numbers/device/claim/socket?mobile_claim_ticket=` adresine WebSocket açar; API anahtarı tarayıcıya verilmez.
		 */
		deviceClaimTicket: (request: DeviceClaimRequest = {}, options?: RequestOptions) =>
			transport.json<DeviceClaimTicketResponse>({ method: "POST", path: "/numbers/device/claim/ticket", body: { label: request.label }, op: "numbers.device_claim_ticket", options }),

		/**
		 * Eşleşen en yeni SMS'i bekler (`GET /numbers/sms/wait`). `codeRegex` eşleşmezse `code: null` döner.
		 * Süre dolarsa `WaitTimeoutError` (`code: "wait_timeout"`) fırlatır.
		 */
		waitForSms: (query: SmsWaitQuery, options?: WaitOptions) =>
			transport.json<SmsMessage>({
				method: "GET",
				path: "/numbers/sms/wait",
				query: {
					number: query.number,
					sender: query.sender,
					timestamp: toQueryValue(query.timestamp),
					match_regex: query.matchRegex,
					code_regex: query.codeRegex,
					mark_as_read: toQueryValue(query.markAsRead),
				},
				op: "numbers.wait_for_sms",
				wait: true,
				options,
			}),
	};
}

export type NumbersService = ReturnType<typeof createNumbers>;
