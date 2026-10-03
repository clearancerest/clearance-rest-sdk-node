const { buildUrl } = require('../core/url');
const { csv, paginate } = require('../core/query');
const { verifySignature, constructEvent } = require('../core/webhook-signature');
const { ChallengeRequestError } = require('../errors');

// Projenin GİDEN webhook abonelikleri: olaylar projenin kendi URL'ine imzalı HTTP POST ile
// iletilir (bkz. clearance-rest-core API.md). Gelen platform webhook'larıyla ilgisi yoktur.
function create({ config, sendRequest }) {
	const labelsFor = (op, options) => ({ ...options.labels, op });

	function requireId(options) {
		if (!options.id) throw new ChallengeRequestError('id parametresi zorunludur.', { service: 'webhooks' });
		return encodeURIComponent(options.id);
	}

	const call = (op, path, options, extra = {}) =>
		sendRequest(buildUrl(config.webhooksUrl, path, extra.params), {
			method: extra.method ?? 'GET',
			body: extra.body,
			timeout: options.timeout,
			signal: options.signal,
			service: 'webhooks',
			labels: labelsFor(op, options),
		});

	/**
	 * Abone olunabilir olay tiplerinin kataloğu (`GET /webhooks/event-types`).
	 * @param {object} [options]
	 * @returns {Promise<any>}
	 */
	async function eventTypes(options = {}) {
		return call('webhooks.event_types', '/event-types', options);
	}

	/**
	 * Endpoint oluşturur (`POST /webhooks/endpoints`). Yanıttaki `endpoint.secret` yalnızca burada ve
	 * `rotateSecret`'ta döner.
	 *
	 * @param {object} options
	 * @param {string} options.url - `https` URL (yalnızca localhost için `http`)
	 * @param {string[]} options.eventTypes - tam ad, `number.*`, `email_account.*` ya da `*` (veya event_types)
	 * @param {string} [options.description]
	 * @param {boolean} [options.enabled=true]
	 * @param {string} [options.secret] - verilmezse sunucu üretir
	 * @returns {Promise<any>}
	 */
	async function createEndpoint(options = {}) {
		const body = { url: options.url, event_types: options.eventTypes ?? options.event_types };
		if (options.description !== undefined) body.description = options.description;
		if (options.enabled !== undefined) body.enabled = options.enabled;
		if (options.secret !== undefined) body.secret = options.secret;
		return call('webhooks.create_endpoint', '/endpoints', options, { method: 'POST', body });
	}

	/** Projenin endpoint'leri (`GET /webhooks/endpoints`). */
	async function listEndpoints(options = {}) {
		return call('webhooks.list_endpoints', '/endpoints', options);
	}

	/** Tek endpoint (`GET /webhooks/endpoints/:id`). */
	async function getEndpoint(options = {}) {
		return call('webhooks.get_endpoint', `/endpoints/${requireId(options)}`, options);
	}

	/**
	 * Endpoint'i günceller (`PATCH /webhooks/endpoints/:id`): `url`, `eventTypes`, `description`, `enabled`.
	 * `enabled: true` otomatik devre dışı kalmış endpoint'i yeniden etkinleştirir.
	 */
	async function updateEndpoint(options = {}) {
		const id = requireId(options);
		const body = {};
		if (options.url !== undefined) body.url = options.url;
		const types = options.eventTypes ?? options.event_types;
		if (types !== undefined) body.event_types = types;
		if (options.description !== undefined) body.description = options.description;
		if (options.enabled !== undefined) body.enabled = options.enabled;
		return call('webhooks.update_endpoint', `/endpoints/${id}`, options, { method: 'PATCH', body });
	}

	/** Endpoint'i ve teslim kayıtlarını siler (`DELETE /webhooks/endpoints/:id`). */
	async function deleteEndpoint(options = {}) {
		return call('webhooks.delete_endpoint', `/endpoints/${requireId(options)}`, options, { method: 'DELETE' });
	}

	/** Yeni imza anahtarı üretir; eski anahtar hemen geçersiz olur (`POST .../rotate-secret`). */
	async function rotateSecret(options = {}) {
		return call('webhooks.rotate_secret', `/endpoints/${requireId(options)}/rotate-secret`, options, { method: 'POST' });
	}

	/** Endpoint'e `webhook.test` olayı gönderir; `delivery_id` döner (`POST .../test`). */
	async function testEndpoint(options = {}) {
		return call('webhooks.test_endpoint', `/endpoints/${requireId(options)}/test`, options, { method: 'POST' });
	}

	/**
	 * Endpoint'in teslim kayıtları (`GET /webhooks/endpoints/:id/deliveries`), en yeni önce.
	 * @param {object} options
	 * @param {string} options.id
	 * @param {string} [options.status] - `pending` | `succeeded` | `failed`
	 * @param {number} [options.limit]
	 * @param {string} [options.cursor]
	 */
	async function listDeliveries(options = {}) {
		const params = {};
		const status = csv(options.status);
		if (status) params.status = status;
		if (options.limit !== undefined) params.limit = options.limit;
		if (options.cursor !== undefined) params.cursor = options.cursor;
		return call('webhooks.list_deliveries', `/endpoints/${requireId(options)}/deliveries`, options, { params });
	}

	/** `listDeliveries`'i sayfalar arasında öğe öğe dolaşır (async iterator). */
	async function* iterateDeliveries(options = {}) {
		yield* paginate((cursor) => listDeliveries({ ...options, cursor }), 'deliveries', options.cursor);
	}

	/** Tek teslim kaydı; gönderilen olayın `payload`'ını içerir (`GET /webhooks/deliveries/:id`). */
	async function getDelivery(options = {}) {
		return call('webhooks.get_delivery', `/deliveries/${requireId(options)}`, options);
	}

	/** Başarısız (`failed`) bir teslimi yeniden kuyruğa alır (`POST /webhooks/deliveries/:id/retry`). */
	async function retryDelivery(options = {}) {
		return call('webhooks.retry_delivery', `/deliveries/${requireId(options)}/retry`, options, { method: 'POST' });
	}

	return {
		eventTypes,
		createEndpoint,
		listEndpoints,
		getEndpoint,
		updateEndpoint,
		deleteEndpoint,
		rotateSecret,
		testEndpoint,
		listDeliveries,
		iterateDeliveries,
		getDelivery,
		retryDelivery,
		// Ağ isteği yapmayan imza yardımcıları (bkz. core/webhook-signature.js).
		verifySignature,
		constructEvent,
	};
}

module.exports = { create };
