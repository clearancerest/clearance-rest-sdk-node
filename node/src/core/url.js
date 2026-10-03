/**
 * URL ve query parametrelerini birleştirerek tam URL oluşturur.
 * @param {string} baseUrl
 * @param {string} path
 * @param {Record<string, any>} [params]
 * @returns {string}
 */
function buildUrl(baseUrl, path, params) {
	const cleanBase = baseUrl.replace(/\/+$/, '');
	const cleanPath = path.startsWith('/') ? path : `/${path}`;
	const url = new URL(`${cleanBase}${cleanPath}`);

	if (params) {
		for (const [key, value] of Object.entries(params)) {
			if (value !== undefined && value !== null) {
				url.searchParams.append(key, String(value));
			}
		}
	}

	return url.toString();
}

module.exports = { buildUrl };
