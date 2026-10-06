const test = require('node:test');
const assert = require('node:assert/strict');
const { createHmac } = require('node:crypto');
const { createClient, ChallengeRequestError, ChallengePreconditionError, ChallengeError } = require('../src/index.js');

// Özel axios adapter'ı enjekte edilen istemci: ağa çıkmadan istekleri kaydeder.
function recorder(respond) {
	const calls = [];
	const adapter = async (config) => {
		const call = { url: config.url, method: String(config.method).toUpperCase(), headers: config.headers.toJSON(), body: config.data ? JSON.parse(config.data) : undefined };
		calls.push(call);
		const { status = 200, body = { success: true } } = respond(call) ?? {};
		return { data: JSON.stringify(body), status, statusText: '', headers: { 'content-type': 'application/json' }, config, request: {} };
	};
	return { calls, adapter };
}

test('createClient: apiKey, default timeout and baseUrl; service URLs can be overridden', async () => {
	const { calls, adapter } = recorder(() => ({ body: { success: true, items: [], next_cursor: null } }));
	const client = createClient({ apiKey: 'cr_live_x', baseUrl: 'https://example.test/', timeout: 5000, adapter, urls: { emails: 'http://localhost:8787/emails' } });

	await client.numbers.search();
	await client.emails.searchAccounts();

	assert.equal(calls[0].url, 'https://example.test/numbers/items');
	assert.equal(calls[0].headers['X-API-Key'], 'cr_live_x');
	assert.equal(calls[0].headers['X-Service-Timeout'], '5000');
	assert.equal(calls[1].url, 'http://localhost:8787/emails/accounts');
});

test('createClient: a per-call timeout overrides the default; no header is added without an apiKey', async () => {
	const saved = process.env.CLEARANCE_REST_API_KEY;
	delete process.env.CLEARANCE_REST_API_KEY;
	try {
		const { calls, adapter } = recorder(() => ({}));
		const client = createClient({ adapter, timeout: 5000 });
		await client.numbers.search({ timeout: 1234 });
		assert.equal(calls[0].headers['X-Service-Timeout'], '1234');
		assert.equal('X-API-Key' in calls[0].headers, false);
	} finally {
		if (saved !== undefined) process.env.CLEARANCE_REST_API_KEY = saved;
	}
});

test('numbers.search: filters are converted to a query (array → comma-separated, metadata.<key>)', async () => {
	const { calls, adapter } = recorder(() => ({ body: { success: true, items: [] } }));
	const client = createClient({ apiKey: 'k', adapter });

	await client.numbers.search({
		status: [ 'ACTIVE', 'OFFLINE' ],
		numberProvider: 'mobile',
		capability: [ 'sms' ],
		phoneNumber: '+905321112233',
		metadata: { owner_id: 'org_1', tier: 'gold' },
		metadataAbsent: [ 'legacy' ],
		limit: 20,
		cursor: 'abc',
	});

	const url = new URL(calls[0].url);
	assert.equal(url.pathname, '/numbers/items');
	assert.deepEqual(Object.fromEntries(url.searchParams), {
		status: 'ACTIVE,OFFLINE',
		number_provider: 'mobile',
		capability: 'sms',
		phone_number: '+905321112233',
		limit: '20',
		cursor: 'abc',
		'metadata.owner_id': 'org_1',
		'metadata.tier': 'gold',
		metadata_absent: 'legacy',
	});
});

test('numbers.iterate: manages the cursor itself and yields all items in order', async () => {
	const pages = { undefined: { items: [ { id: 'a' }, { id: 'b' } ], next_cursor: 'c1' }, c1: { items: [ { id: 'c' } ], next_cursor: null } };
	const { calls, adapter } = recorder((call) => ({ body: { success: true, ...pages[new URL(call.url).searchParams.get('cursor') ?? 'undefined'] } }));
	const client = createClient({ apiKey: 'k', adapter });

	const seen = [];
	for await (const item of client.numbers.iterate({ status: 'ACTIVE', limit: 2 })) seen.push(item.id);

	assert.deepEqual(seen, [ 'a', 'b', 'c' ]);
	assert.equal(calls.length, 2);
	assert.equal(new URL(calls[1].url).searchParams.get('status'), 'ACTIVE');
});

test('numbers.get / updateMetadata: path, body and If-Match header', async () => {
	const { calls, adapter } = recorder(() => ({ body: { success: true, item: { id: 'n1', version: 4 } } }));
	const client = createClient({ apiKey: 'k', adapter });

	await client.numbers.get({ id: 'n/1' });
	assert.equal(calls[0].url, 'https://api.clearance.rest/numbers/items/n%2F1');
	assert.equal(calls[0].method, 'GET');

	await client.numbers.updateMetadata({ id: 'n1', metadata: { owner_id: 'org_2', old: null }, ifMatch: 3 });
	assert.equal(calls[1].method, 'PATCH');
	assert.deepEqual(calls[1].body, { metadata: { owner_id: 'org_2', old: null } });
	assert.equal(calls[1].headers['If-Match'], '"3"');
	assert.equal(calls[1].headers['Content-Type'] ?? calls[1].headers['content-type'], 'application/json');

	await client.numbers.updateMetadata({ id: 'n1', metadata: { a: 1 } });
	assert.equal('If-Match' in calls[2].headers, false);

	await client.numbers.updateMetadata({ id: 'n1', metadata: { a: 1 }, ifMatch: '"7"' });
	assert.equal(calls[3].headers['If-Match'], '"7"');
});

test('numbers: a missing id and metadata throw ChallengeRequestError without going to the network', async () => {
	const { calls, adapter } = recorder(() => ({}));
	const client = createClient({ apiKey: 'k', adapter });
	await assert.rejects(client.numbers.get({}), ChallengeRequestError);
	await assert.rejects(client.numbers.updateMetadata({ id: 'n1' }), ChallengeRequestError);
	await assert.rejects(client.numbers.updateMetadata({ metadata: {} }), ChallengeRequestError);
	assert.equal(calls.length, 0);
});

test('HTTP 412: ChallengePreconditionError (a ChallengeRequestError subclass), carries currentVersion', async () => {
	const { adapter } = recorder(() => ({ status: 412, body: { success: false, error: 'version mismatch', current_version: 9 } }));
	const client = createClient({ apiKey: 'k', adapter });

	await assert.rejects(client.numbers.updateMetadata({ id: 'n1', metadata: { a: 1 }, ifMatch: 1 }), (err) => {
		assert.ok(err instanceof ChallengePreconditionError);
		assert.ok(err instanceof ChallengeRequestError);
		assert.ok(err instanceof ChallengeError);
		assert.equal(err.currentVersion, 9);
		assert.equal(err.status, 412);
		assert.equal(err.message, 'version mismatch');
		return true;
	});
});

test('emails.searchAccounts / getAccount / updateAccountMetadata / iterateAccounts', async () => {
	const { calls, adapter } = recorder((call) => {
		if (call.method === 'GET' && new URL(call.url).pathname === '/emails/accounts') {
			const cursor = new URL(call.url).searchParams.get('cursor');
			return { body: { success: true, accounts: cursor ? [ { email: 'b@x.com' } ] : [ { email: 'a@x.com' } ], next_cursor: cursor ? null : 'c1' } };
		}
		return { body: { success: true, account: { email: 'a@x.com', version: 1 } } };
	});
	const client = createClient({ apiKey: 'k', adapter });

	await client.emails.searchAccounts({ status: 'REAUTH_REQUIRED', emailProvider: [ 'gmail', 'outlook' ], email: 'a@x.com', metadata: { owner_id: 'org_1' }, limit: 5 });
	const q = new URL(calls[0].url).searchParams;
	assert.equal(q.get('status'), 'REAUTH_REQUIRED');
	assert.equal(q.get('email_provider'), 'gmail,outlook');
	assert.equal(q.get('email'), 'a@x.com');
	assert.equal(q.get('metadata.owner_id'), 'org_1');

	await client.emails.getAccount({ email: 'a@x.com' });
	assert.equal(calls[1].url, 'https://api.clearance.rest/emails/accounts/a%40x.com');

	await client.emails.updateAccountMetadata({ email: 'a@x.com', metadata: { owner_id: 'org_2' }, ifMatch: 1 });
	assert.equal(calls[2].method, 'PATCH');
	assert.equal(calls[2].headers['If-Match'], '"1"');

	const seen = [];
	for await (const account of client.emails.iterateAccounts({ limit: 1 })) seen.push(account.email);
	assert.deepEqual(seen, [ 'a@x.com', 'b@x.com' ]);

	await assert.rejects(client.emails.getAccount({}), ChallengeRequestError);
});

test('the existing emails.accounts keeps working unchanged as a per-provider list', async () => {
	const { calls, adapter } = recorder(() => ({ body: { success: true, accounts: [] } }));
	const client = createClient({ apiKey: 'k', adapter });
	await client.emails.accounts({ emailProvider: 'gmail' });
	assert.equal(calls[0].url, 'https://api.clearance.rest/emails/gmail/accounts');
});

test('webhooks: endpoint management is called with the right method, path and body', async () => {
	const { calls, adapter } = recorder(() => ({ body: { success: true } }));
	const client = createClient({ apiKey: 'k', adapter });

	await client.webhooks.eventTypes();
	await client.webhooks.createEndpoint({ url: 'https://hooks.example.com/in', eventTypes: [ 'number.*' ], description: 'd', enabled: false, secret: 'whsec_custom_secret_value' });
	await client.webhooks.listEndpoints();
	await client.webhooks.getEndpoint({ id: 'e1' });
	await client.webhooks.updateEndpoint({ id: 'e1', eventTypes: [ '*' ], enabled: true });
	await client.webhooks.rotateSecret({ id: 'e1' });
	await client.webhooks.testEndpoint({ id: 'e1' });
	await client.webhooks.listDeliveries({ id: 'e1', status: 'failed', limit: 10, cursor: 'c' });
	await client.webhooks.getDelivery({ id: 'd1' });
	await client.webhooks.retryDelivery({ id: 'd1' });
	await client.webhooks.deleteEndpoint({ id: 'e1' });

	const summary = calls.map((c) => `${c.method} ${new URL(c.url).pathname}${new URL(c.url).search}`);
	assert.deepEqual(summary, [
		'GET /webhooks/event-types',
		'POST /webhooks/endpoints',
		'GET /webhooks/endpoints',
		'GET /webhooks/endpoints/e1',
		'PATCH /webhooks/endpoints/e1',
		'POST /webhooks/endpoints/e1/rotate-secret',
		'POST /webhooks/endpoints/e1/test',
		'GET /webhooks/endpoints/e1/deliveries?status=failed&limit=10&cursor=c',
		'GET /webhooks/deliveries/d1',
		'POST /webhooks/deliveries/d1/retry',
		'DELETE /webhooks/endpoints/e1',
	]);
	assert.deepEqual(calls[1].body, { url: 'https://hooks.example.com/in', event_types: [ 'number.*' ], description: 'd', enabled: false, secret: 'whsec_custom_secret_value' });
	assert.deepEqual(calls[4].body, { event_types: [ '*' ], enabled: true });
	await assert.rejects(client.webhooks.getEndpoint({}), ChallengeRequestError);
});

test('webhooks.iterateDeliveries walks across pages', async () => {
	const { adapter } = recorder((call) => {
		const cursor = new URL(call.url).searchParams.get('cursor');
		return { body: { success: true, deliveries: cursor ? [ { id: 'd2' } ] : [ { id: 'd1' } ], next_cursor: cursor ? null : 'c1' } };
	});
	const client = createClient({ apiKey: 'k', adapter });
	const ids = [];
	for await (const d of client.webhooks.iterateDeliveries({ id: 'e1' })) ids.push(d.id);
	assert.deepEqual(ids, [ 'd1', 'd2' ]);
});

// --- imza doğrulaması: sunucunun hesabıyla (HMAC-SHA256, "<t>.<gövde>") birebir ---

const SECRET = 'whsec_test_secret';
const BODY = '{"id":"evt_1","type":"number.assigned","created_at":1,"data":{"number":{"id":"n1"}}}';
const sign = (secret, t, body) => `v1=${createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}`;

test('webhooks.verifySignature: a valid signature, different header formats', async () => {
	const { webhooks } = createClient({ apiKey: 'k' });
	const t = Math.floor(Date.now() / 1000);
	const signature = sign(SECRET, t, BODY);

	assert.equal(await webhooks.verifySignature(BODY, { 'x-webhook-timestamp': String(t), 'x-webhook-signature': signature }, SECRET), true);
	// Node IncomingHttpHeaders: büyük/küçük harf duyarsız
	assert.equal(await webhooks.verifySignature(BODY, { 'X-Webhook-Timestamp': String(t), 'X-Webhook-Signature': signature }, SECRET), true);
	// Fetch Headers
	assert.equal(await webhooks.verifySignature(BODY, new Headers({ 'x-webhook-timestamp': String(t), 'x-webhook-signature': signature }), SECRET), true);
});

test('webhooks.verifySignature: a tampered body, a wrong secret, an old timestamp and a missing header are rejected', async () => {
	const { webhooks } = createClient({ apiKey: 'k' });
	const t = Math.floor(Date.now() / 1000);
	const headers = { 'x-webhook-timestamp': String(t), 'x-webhook-signature': sign(SECRET, t, BODY) };

	assert.equal(await webhooks.verifySignature(`${BODY} `, headers, SECRET), false);
	assert.equal(await webhooks.verifySignature(BODY, headers, 'whsec_other'), false);
	assert.equal(await webhooks.verifySignature(BODY, {}, SECRET), false);

	const old = t - 301;
	assert.equal(await webhooks.verifySignature(BODY, { 'x-webhook-timestamp': String(old), 'x-webhook-signature': sign(SECRET, old, BODY) }, SECRET), false);
	assert.equal(await webhooks.verifySignature(BODY, { 'x-webhook-timestamp': String(old), 'x-webhook-signature': sign(SECRET, old, BODY) }, SECRET, { toleranceSec: 600 }), true);
});

test('webhooks.constructEvent: returns the event with a valid signature, ChallengeRequestError with an invalid one', async () => {
	const { webhooks } = createClient({ apiKey: 'k' });
	const t = Math.floor(Date.now() / 1000);
	const event = await webhooks.constructEvent(BODY, { 'x-webhook-timestamp': String(t), 'x-webhook-signature': sign(SECRET, t, BODY) }, SECRET);
	assert.equal(event.type, 'number.assigned');
	assert.equal(event.data.number.id, 'n1');

	await assert.rejects(webhooks.constructEvent(BODY, { 'x-webhook-timestamp': String(t), 'x-webhook-signature': 'v1=00' }, SECRET), ChallengeRequestError);
});
