const test = require('node:test');
const assert = require('node:assert/strict');
const { parse } = require('url');
const create_stub_server = require('./helpers/stub_server');
const create_service = require('../src/client/create_service');
const { ServiceError } = require('../src/errors');

test('request: timeout_ms verilince X-Service-Timeout header\'ı gönderir, verilmezse hiç eklemez', async ( t ) => {
	const stub = create_stub_server();
	const base_url = await stub.listen();
	t.after(() => stub.close());
	const seen = [];

	stub.set_handler(( req, res ) => {
		seen.push({ headers: req.headers, query: parse(req.url, true).query });
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ ok: true }));
	});

	const request = create_service('test', base_url);

	await request({ method: 'GET', path: '/x', timeout_ms: 5000 });
	assert.equal(seen[0].headers['x-service-timeout'], '5000');

	await request({ method: 'GET', path: '/x' });
	assert.equal(seen[1].headers['x-service-timeout'], undefined);
});

test('request: params içindeki undefined değerler query string\'e hiç girmez', async ( t ) => {
	const stub = create_stub_server();
	const base_url = await stub.listen();
	t.after(() => stub.close());
	let seen_query;

	stub.set_handler(( req, res ) => {
		seen_query = parse(req.url, true).query;
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ ok: true }));
	});

	const request = create_service('test', base_url);
	await request({ method: 'GET', path: '/x', params: { number: '+90', timestamp: undefined, sender: undefined } });

	assert.deepEqual({ ...seen_query }, { number: '+90' });
});

test('request: HTTP >= 400 ServiceError fırlatır, gövdeyi taşır', async ( t ) => {
	const stub = create_stub_server();
	const base_url = await stub.listen();
	t.after(() => stub.close());

	stub.set_handler(( req, res ) => {
		res.writeHead(400, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: false, error: 'geçersiz istek' }));
	});

	const request = create_service('captchas', base_url);

	await assert.rejects(
		() => request({ method: 'GET', path: '/x' }),
		( err ) => {
			assert.ok(err instanceof ServiceError);
			assert.equal(err.service, 'captchas');
			assert.equal(err.status, 400);
			assert.equal(err.message, 'geçersiz istek');
			return true;
		},
	);
});

test('request: HTTP 200 + serbest gövde olduğu gibi döner (timeout yorumu leaf fonksiyonlarda)', async ( t ) => {
	const stub = create_stub_server();
	const base_url = await stub.listen();
	t.after(() => stub.close());

	stub.set_handler(( req, res ) => {
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: false, error: 'timeout' }));
	});

	const request = create_service('test', base_url);
	const data = await request({ method: 'GET', path: '/x' });

	assert.deepEqual(data, { success: false, error: 'timeout' });
});
