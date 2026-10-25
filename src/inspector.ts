// `createClient({ inspector })` seçeneğinin yapısal arayüzü. SDK bir inspector paketini import etmez; olay
// metodlarından herhangi birini taşıyan her nesne kabul edilir. Metodlar senkron ve hızlı dönmelidir;
// fırlatılan hata ya da reddedilen promise isteği etkilemez.

export type InspectorLabels = Record<string, string>;

export interface InspectorRequestEvent {
	request_id: string;
	labels: InspectorLabels;
	attempt: number;
	method: string;
	url: string;
	headers: Record<string, string>;
	body: string | undefined;
}

export interface InspectorResponseEvent {
	request_id: string;
	labels: InspectorLabels;
	attempt: number;
	status: number;
	headers: Record<string, string>;
	duration_ms: number;
}

export interface InspectorBodyEvent {
	request_id: string;
	labels: InspectorLabels;
	attempt: number;
	bytes: number;
	parse_ok: boolean;
	read_ms: number;
	raw_body: string | undefined;
}

export interface InspectorErrorEvent {
	request_id: string;
	labels: InspectorLabels;
	attempt: number;
	/** `network` (istek yanıt almadan başarısız), `parse` (yanıt JSON değil), `domain` (API hata döndürdü). */
	phase: "network" | "parse" | "domain";
	error: unknown;
}

export interface InspectorSettledEvent {
	request_id: string;
	labels: InspectorLabels;
	method: string;
	url: string;
	attempts: number;
	/** `ok`: istek başarıyla tamamlandı. `error`: ağ hatası, iptal, zaman aşımı ya da API hatası. */
	outcome: "ok" | "error";
	duration_ms: number;
	error?: unknown;
}

export type InspectorHook<E> = (event: E) => unknown;

/**
 * Gözlemci: `onRequest`, `onResponse`, `onBody`, `onError`, `onSettled` metodlarından herhangi birini taşıyan nesne
 * (PHP SDK'sıyla aynı yapısal arayüz). `@inspector-rest/sdk`'nın `create_inspector(...)` örneği gibi snake_case
 * adlı (`on_request`, ...) nesneler de olduğu gibi kabul edilir; her olay için önce camelCase, yoksa snake_case
 * metod çağrılır.
 */
export interface Inspector {
	onRequest?: InspectorHook<InspectorRequestEvent>;
	onResponse?: InspectorHook<InspectorResponseEvent>;
	onBody?: InspectorHook<InspectorBodyEvent>;
	onError?: InspectorHook<InspectorErrorEvent>;
	onSettled?: InspectorHook<InspectorSettledEvent>;
	on_request?: InspectorHook<InspectorRequestEvent>;
	on_response?: InspectorHook<InspectorResponseEvent>;
	on_body?: InspectorHook<InspectorBodyEvent>;
	on_error?: InspectorHook<InspectorErrorEvent>;
	on_settled?: InspectorHook<InspectorSettledEvent>;
}

interface EventMap {
	request: InspectorRequestEvent;
	response: InspectorResponseEvent;
	body: InspectorBodyEvent;
	error: InspectorErrorEvent;
	settled: InspectorSettledEvent;
}

const HOOKS: Record<keyof EventMap, [camel: string, snake: string]> = {
	request: ["onRequest", "on_request"],
	response: ["onResponse", "on_response"],
	body: ["onBody", "on_body"],
	error: ["onError", "on_error"],
	settled: ["onSettled", "on_settled"],
};

/** Inspector olaylarını güvenli yayar: gözlemcinin hatası isteği hiçbir zaman etkilemez. */
export function createEmitter(inspector: Inspector | undefined): <K extends keyof EventMap>(name: K, event: EventMap[K]) => void {
	return (name, event) => {
		if (!inspector) return;
		const [camel, snake] = HOOKS[name];
		const bag = inspector as unknown as Record<string, unknown>;
		const hook = typeof bag[camel] === "function" ? camel : typeof bag[snake] === "function" ? snake : null;
		if (!hook) return;
		try {
			const result = (bag[hook] as (event: unknown) => unknown).call(inspector, event);
			if (result && typeof (result as Promise<unknown>).then === "function") {
				(result as Promise<unknown>).then(undefined, (err: unknown) => console.error(`[clearance-rest-sdk] inspector ${hook} rejected:`, err));
			}
		} catch (err) {
			console.error(`[clearance-rest-sdk] inspector ${hook} threw:`, err);
		}
	};
}

/** Label değerlerini string'e çevirir; boş / null / undefined olanları atar. */
export function normalizeLabels(source: Record<string, unknown> | undefined): InspectorLabels {
	const out: InspectorLabels = {};
	for (const [key, value] of Object.entries(source ?? {})) {
		if (value === null || value === undefined || value === "") continue;
		out[key] = String(value);
	}
	return out;
}
