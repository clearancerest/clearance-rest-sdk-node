const test = require('node:test');
const assert = require('node:assert/strict');
const create_stub_server = require('./helpers/stub_server');
const create_service = require('../src/client/create_service');
const numbers = require('../src/numbers');

test('numbers.sms_wait: number/timestamp zorunlu, timeout null döner', async ( t ) => {
	const stub = create_stub_server();
	const base_url = await stub.listen();
	t.after(() => stub.close());

	stub.set_handler(( req, res ) => {
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: false, error: 'timeout' }));
	});

	const client = numbers(create_service('numbers', base_url), { base_url, project_key: 'proj-1' });

	await assert.rejects(() => client.sms_wait({ timestamp: 1 }), /number zorunludur/);
	await assert.rejects(() => client.sms_wait({ number: '+90' }), /timestamp zorunludur/);

	assert.equal(await client.sms_wait({ number: '+905321112233', timestamp: 1 }), null);
});

test('numbers.list / release: X-Project-Key otomatik eklenir', async ( t ) => {
	const stub = create_stub_server();
	const base_url = await stub.listen();
	t.after(() => stub.close());
	let seen_header;

	stub.set_handler(( req, res ) => {
		seen_header = req.headers['x-project-key'];
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, numbers: [] }));
	});

	const client = numbers(create_service('numbers', base_url), { base_url, project_key: 'visa-slots-web' });

	await client.list();
	assert.equal(seen_header, 'visa-slots-web');

	await client.twilio.countries();
	assert.equal(seen_header, 'visa-slots-web');
});

test('numbers.sms_wait / mobile.verify_start: X-Project-Key EKLEMEZ', async ( t ) => {
	const stub = create_stub_server();
	const base_url = await stub.listen();
	t.after(() => stub.close());
	let seen_header;

	stub.set_handler(( req, res ) => {
		seen_header = req.headers['x-project-key'];
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true }));
	});

	const client = numbers(create_service('numbers', base_url), { base_url, project_key: 'visa-slots-web' });

	await client.mobile.verify_start({ phone_number: '+905321112233' });
	assert.equal(seen_header, undefined);
});

test('numbers.mobile.claim.socket_url: ws(s):// üretir, project_key zorunlu', async () => {
	const client = numbers(create_service('numbers', 'https://numbers.challenges.sqaft.com'), {
		base_url: 'https://numbers.challenges.sqaft.com',
		project_key: 'proj-1',
	});

	assert.equal(
		client.mobile.claim.socket_url({ label: 'panel' }),
		'wss://numbers.challenges.sqaft.com/providers/mobile/claim/socket?project_key=proj-1&label=panel',
	);
});

test('numbers.mobile.claim.socket_url: project_key hiç verilmezse fırlatır', () => {
	const client = numbers(create_service('numbers', 'https://numbers.challenges.sqaft.com'), {
		base_url: 'https://numbers.challenges.sqaft.com',
	});

	assert.throws(() => client.mobile.claim.socket_url(), /project_key/);
});
