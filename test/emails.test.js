const test = require('node:test');
const assert = require('node:assert/strict');
const { parse } = require('url');
const create_stub_server = require('./helpers/stub_server');
const create_service = require('../src/client/create_service');
const emails = require('../src/emails');

test('emails.get_email: başarı ham gövdeyi döner, timeout null döner', async ( t ) => {
	const stub = create_stub_server();
	const base_url = await stub.listen();
	t.after(() => stub.close());
	let call = 0;

	stub.set_handler(( req, res ) => {
		call++;
		res.writeHead(200, { 'content-type': 'application/json' });
		if(call === 1) {
			res.end(JSON.stringify({ code: '123456', messageId: '<a>', attachments: [] }));
		} else {
			res.end(JSON.stringify({ success: false, error: 'timeout' }));
		}
	});

	const client = emails(create_service('emails', base_url), { base_url });

	const first = await client.get_email({ email_account: 'a@b.com' });
	assert.equal(first.code, '123456');

	const second = await client.get_email({ email_account: 'a@b.com' });
	assert.equal(second, null);
});

test('emails.get_attachment: key zorunludur, path doğru encode edilir', async ( t ) => {
	const stub = create_stub_server();
	const base_url = await stub.listen();
	t.after(() => stub.close());
	let seen_path;

	stub.set_handler(( req, res ) => {
		seen_path = parse(req.url).pathname;
		res.writeHead(200, { 'content-type': 'application/octet-stream' });
		res.end(Buffer.from('binary-data'));
	});

	const client = emails(create_service('emails', base_url), { base_url });

	await assert.rejects(() => client.get_attachment({}), /key zorunludur/);

	const data = await client.get_attachment({ key: '167_1_a b.png' });
	assert.equal(seen_path, '/attachments/167_1_a%20b.png');
	assert.ok(Buffer.isBuffer(data));
});

test('emails.gmail: admin_key configden gelir, oauth_start_url http çağrısı yapmaz', async ( t ) => {
	const stub = create_stub_server();
	const base_url = await stub.listen();
	t.after(() => stub.close());
	let seen_header;

	stub.set_handler(( req, res ) => {
		seen_header = req.headers['x-admin-key'];
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, accounts: [] }));
	});

	const client = emails(create_service('emails', base_url), { base_url, admin_key: 'secret-admin' });

	const url = client.gmail.oauth_start_url({ return_url: 'https://panel.example/callback' });
	assert.equal(url, `${base_url}/gmail/oauth/start?return_url=https%3A%2F%2Fpanel.example%2Fcallback`);

	await client.gmail.accounts();
	assert.equal(seen_header, 'secret-admin');
});
