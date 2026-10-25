// Servislerin ortak sorgu / başlık / sayfalama yardımcıları.

export type Csv<T extends string = string> = T | readonly T[];

export type QueryValue = string | number | boolean | Date | readonly (string | number)[] | null | undefined;

/** Dizi → virgülle ayrılmış string; Date → epoch ms; boş değerler `undefined`. */
export function toQueryValue(value: QueryValue): string | undefined {
	if (value === undefined || value === null) return undefined;
	if (value instanceof Date) return String(value.getTime());
	if (Array.isArray(value)) {
		const list = value.map(String).filter(Boolean);
		return list.length ? list.join(",") : undefined;
	}
	const text = String(value);
	return text === "" ? undefined : text;
}

/** `metadata: { owner_id: "x" }` → `{ "metadata.owner_id": "x" }`. */
export function metadataFilters(metadata: Record<string, string | number | boolean> | undefined): Record<string, string> {
	const out: Record<string, string> = {};
	for (const [key, value] of Object.entries(metadata ?? {})) out[`metadata.${key}`] = String(value);
	return out;
}

/** `ifMatch`: sürüm numarası (`3`), tırnaklı etiket (`'"3"'`) ya da `"*"`. */
export function ifMatchHeaders(ifMatch: number | string | undefined | null): Record<string, string> | undefined {
	if (ifMatch === undefined || ifMatch === null) return undefined;
	const text = String(ifMatch).trim();
	return { "If-Match": text === "*" || text.startsWith('"') || text.startsWith("W/") ? text : `"${text}"` };
}

/** `undefined` değerleri atar (sıfır, `false` ve boş string korunur). */
export function present<T extends Record<string, unknown>>(values: T): Partial<T> {
	return Object.fromEntries(Object.entries(values).filter(([, value]) => value !== undefined)) as Partial<T>;
}

/** Path segmentini kodlar; boş parça başka bir uca denk geleceği için reddedilir. */
export function seg(value: string, name = "id"): string {
	if (typeof value !== "string" || value === "") throw new TypeError(`${name} is required.`);
	return encodeURIComponent(value);
}

/** Cursor sayfalı bir listelemeyi öğe öğe dolaşır; `next_cursor` `null` olunca biter. */
export async function* paginate<T>(
	fetchPage: (cursor: string | undefined) => Promise<{ items: readonly T[]; next_cursor: string | null }>,
	firstCursor?: string,
): AsyncGenerator<T, void, undefined> {
	let cursor = firstCursor;
	do {
		const page = await fetchPage(cursor);
		for (const item of page.items) yield item;
		cursor = page.next_cursor ?? undefined;
	} while (cursor);
}
