// Inspector izleme: `INSPECTOR_URL` set edilince SDK isteklerinin yaşam döngüsü event'leri
// (request → response → body → settled; kural hatasında `error` phase=domain) inspector'ın
// `/api/ingest` ucuna, `@sqaft/reverse-client`'ın monitoring observer'ı üzerinden gönderilir.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

function freshSdk(env = {}) {
	for (const k of Object.keys(require.cache)) {
		if (k.includes('/clearance-rest-sdk/node/src/')) delete require.cache[k];
	}
	for (const [k, v] of Object.entries(env)) {
		if (v === '' || v === undefined) delete process.env[k];
		else process.env[k] = v;
	}
	return require('../src/index.js');
}

function listen(handler) {
	return new Promise((resolve) => {
		const server = http.createServer(handler);
		server.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((r) => { server.closeAllConnections?.(); server.close(r); }) }));
	});
}

const json = (res, body, status = 200) => {
	res.writeHead(status, { 'content-type': 'application/json' });
	res.end(JSON.stringify(body));
};

async function withServers(apiHandler, run) {
	const events = [];
	const inspector = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			const parsed = JSON.parse(raw);
			events.push(...(parsed.events ?? [ parsed ]));
			json(res, {});
		});
	});
	const api = await listen(apiHandler);
	try {
		await run({ events, inspector, api });
	} finally {
		await api.close();
		await inspector.close();
	}
}

const env = ({ api, inspector }) => ({
	CLEARANCE_REST_NUMBERS_URL: `${api.url}/numbers`,
	CLEARANCE_REST_EMAILS_URL: `${api.url}/emails`,
	CLEARANCE_REST_API_KEY: 'cr_live_test',
	INSPECTOR_URL: inspector.url,
	INSPECTOR_KEY: 'k',
});

test('başarılı istek: request, response, body, settled; label\'lar birleşir (with_labels + servis + op + env)', async () => {
	await withServers((req, res) => json(res, { success: true, numbers: [] }), async (ctx) => {
		const sdk = freshSdk(env(ctx));
		await sdk.with_labels({ account_id: 'acc-1', mission_code: 'm1' }, () => sdk.numbers.list({ sync: true }));
		await sdk.flush();

		assert.deepEqual(ctx.events.map((e) => e.type), [ 'request', 'response', 'body', 'settled' ]);
		const [ request, response, body, settled ] = ctx.events;

		assert.equal(request.method, 'GET');
		assert.equal(request.url, `${ctx.api.url}/numbers/list?sync=true`);
		assert.equal(request.headers['X-API-Key'], 'cr_live_test');
		assert.equal(request.headers['X-Service-Timeout'], '120000');
		assert.equal(request.attempt, 1);
		assert.equal(request.labels.account_id, 'acc-1');
		assert.equal(request.labels.mission_code, 'm1');
		assert.equal(request.labels.service, 'numbers');
		assert.equal(request.labels.op, 'numbers.list');
		assert.ok(request.labels.env);

		assert.equal(response.status, 200);
		assert.equal(typeof response.duration_ms, 'number');
		assert.equal(body.parse_ok, true);
		assert.equal(body.body, '{"success":true,"numbers":[]}');
		assert.equal(body.bytes, Buffer.byteLength(body.body));
		assert.equal(settled.outcome, 'ok');
		assert.equal(settled.attempts, 1);

		const ids = new Set(ctx.events.map((e) => e.request_id));
		assert.equal(ids.size, 1);
	});
});

test('kural hatası: error (phase=domain) + settled(error); hata aynı request_id\'yi taşır', async () => {
	await withServers((req, res) => json(res, { success: false, error: 'numara bu projeye ait değil' }, 404), async (ctx) => {
		const sdk = freshSdk(env(ctx));
		const err = await sdk.numbers.release({ sid: 'x' }).then(() => null, (e) => e);
		await sdk.flush();

		assert.ok(err instanceof sdk.ChallengeRequestError);
		assert.deepEqual(ctx.events.map((e) => e.type), [ 'request', 'response', 'body', 'error', 'settled' ]);
		const errorEvent = ctx.events.find((e) => e.type === 'error');
		assert.equal(errorEvent.phase, 'domain');
		assert.equal(errorEvent.error.name, 'ChallengeRequestError');
		assert.equal(errorEvent.error.message, 'numara bu projeye ait değil');
		assert.equal(ctx.events.find((e) => e.type === 'settled').outcome, 'error');
		assert.equal(err.request_id, errorEvent.request_id);
		assert.equal(new Set(ctx.events.map((e) => e.request_id)).size, 1);
	});
});

test('sunucu timeout\'u (200 + error: timeout) ChallengeTimeoutError olur ve settled(error) yayılır', async () => {
	await withServers((req, res) => json(res, { success: false, error: 'timeout' }), async (ctx) => {
		const sdk = freshSdk(env(ctx));
		await assert.rejects(sdk.emails.wait({ emailAccount: 'a@b.c', timeout: 1000 }), sdk.ChallengeTimeoutError);
		await sdk.flush();
		assert.equal(ctx.events.at(-1).type, 'settled');
		assert.equal(ctx.events.at(-1).outcome, 'error');
		assert.equal(ctx.events.find((e) => e.type === 'request').headers['X-Service-Timeout'], '1000');
	});
});

test('ağ hatası: error (phase=network) + settled(error); ChallengeRequestError request_id taşır', async () => {
	const events = [];
	const inspector = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			const parsed = JSON.parse(raw);
			events.push(...(parsed.events ?? [ parsed ]));
			json(res, {});
		});
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: 'http://127.0.0.1:1/numbers', CLEARANCE_REST_API_KEY: 'k', INSPECTOR_URL: inspector.url });
		const err = await sdk.numbers.list().then(() => null, (e) => e);
		await sdk.flush();
		assert.ok(err instanceof sdk.ChallengeRequestError);
		const errorEvent = events.find((e) => e.type === 'error');
		assert.equal(errorEvent.phase, 'network');
		assert.equal(err.request_id, errorEvent.request_id);
	} finally {
		await inspector.close();
	}
});

test('tüketicinin reverse-client label bağlamı SDK event\'lerine yansır (aynı AsyncLocalStorage)', async () => {
	await withServers((req, res) => json(res, { success: true }), async (ctx) => {
		const sdk = freshSdk(env(ctx));
		const consumer = require('@sqaft/reverse-client/labels');
		await consumer.with_labels({ account_id: 'acc-9', op: 'vfs.auth.login' }, () => sdk.numbers.list());
		await sdk.flush();
		const request = ctx.events.find((e) => e.type === 'request');
		assert.equal(request.labels.account_id, 'acc-9');
		// SDK'nın kendi `op` label'ı tüketicininkini ezer.
		assert.equal(request.labels.op, 'numbers.list');
	});
});

test('INSPECTOR_URL yoksa event yayılmaz ve flush no-op\'tur', async () => {
	await withServers((req, res) => json(res, { success: true }), async (ctx) => {
		const sdk = freshSdk({ ...env(ctx), INSPECTOR_URL: '' });
		await sdk.numbers.list();
		await sdk.flush();
		assert.equal(ctx.events.length, 0);
	});
});

test('createClient({ observer }): kendi observer\'ınız aynı event\'leri alır (Workers\'ta da çalışır)', async () => {
	const { createClient } = require('../src/fetch.js');
	const seen = [];
	const observer = new Proxy({}, { get: (_, prop) => (typeof prop === 'string' && prop.startsWith('on_') ? (payload) => seen.push([ prop, payload ]) : undefined) });
	const client = createClient({
		apiKey: 'k',
		labels: { app: 'worker-1' },
		observer,
		fetch: async () => new Response(JSON.stringify({ success: true, items: [], next_cursor: null }), { status: 200, headers: { 'content-type': 'application/json' } }),
	});
	await client.numbers.search();

	assert.deepEqual(seen.map(([ name ]) => name), [ 'on_request', 'on_response', 'on_body', 'on_settled' ]);
	assert.equal(seen[0][1].labels.app, 'worker-1');
	assert.equal(seen[0][1].labels.op, 'numbers.search');
	assert.equal(seen[3][1].outcome, 'ok');
});
