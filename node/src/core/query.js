// Servislerin ortak sorgu/başlık yardımcıları (envanter listeleme, metadata, koşullu güncelleme).

// Dizi ya da string alan → virgülle ayrılmış string; boşsa undefined.
function csv(value) {
	if (value === undefined || value === null) return undefined;
	const list = (Array.isArray(value) ? value : [ value ]).map(String).filter(Boolean);
	return list.length ? list.join(',') : undefined;
}

// `metadata: { owner_id: 'org_1' }` → `{ 'metadata.owner_id': 'org_1' }`; `metadataAbsent` virgüllü liste.
function metadataParams(options) {
	const params = {};
	for (const [ key, value ] of Object.entries(options.metadata ?? {})) params[`metadata.${key}`] = value;
	const absent = csv(options.metadataAbsent ?? options.metadata_absent);
	if (absent) params.metadata_absent = absent;
	return params;
}

// `ifMatch`: sürüm numarası (`3`), tırnaklı etiket (`'"3"'`) ya da `'*'`. Verilmezse başlık yok.
function ifMatchHeaders(options) {
	const value = options.ifMatch ?? options.if_match;
	if (value === undefined || value === null) return undefined;
	const text = String(value).trim();
	return { 'If-Match': text === '*' || text.startsWith('"') || text.startsWith('W/') ? text : `"${text}"` };
}

// Cursor sayfalı bir listelemeyi öğe öğe dolaşır. `fetchPage(cursor)` yanıt gövdesini döner;
// `itemsKey` gövdedeki dizinin adıdır, `next_cursor` null olunca biter.
async function* paginate(fetchPage, itemsKey, firstCursor) {
	let cursor = firstCursor;
	do {
		const page = await fetchPage(cursor);
		for (const item of page[itemsKey] ?? []) yield item;
		cursor = page.next_cursor ?? undefined;
	} while (cursor);
}

module.exports = { csv, metadataParams, ifMatchHeaders, paginate };
