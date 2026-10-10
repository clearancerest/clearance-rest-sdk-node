const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

// SDK CommonJS — env'i require'dan ÖNCE ayarlayabilmek için modül cache'ini temizler.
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
		server.listen(0, '127.0.0.1', () => {
			const { port } = server.address();
			resolve({
				url: `http://127.0.0.1:${port}`,
				close: () => new Promise((r) => { server.closeAllConnections?.(); server.close(r); }),
			});
		});
	});
}

test('oauthStart: GET /gmail/oauth/start?return_url=&client_state=', async () => {
	let seen;
	const srv = await listen((req, res) => {
		seen = req.url;
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, authorize_url: 'https://accounts.google.com/o/oauth2/...' }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_EMAILS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.emails.oauthStart({
			emailProvider: 'gmail',
			returnUrl: 'https://panel.example/callback',
			clientState: 'state-1',
			timeout: 5000,
		});
		assert.equal(out.authorize_url, 'https://accounts.google.com/o/oauth2/...');
		assert.ok(seen.startsWith('/gmail/oauth/start?'));
		assert.ok(seen.includes('return_url='));
		assert.ok(seen.includes('client_state=state-1'));
	} finally {
		await srv.close();
	}
});

test('oauthStart: an unknown provider throws ChallengeRequestError', async () => {
	const sdk = freshSdk({ INSPECTOR_URL: '' });
	await assert.rejects(
		() => sdk.emails.oauthStart({ emailProvider: 'yahoo', returnUrl: 'x', clientState: 'y' }),
		(e) => e.name === 'ChallengeRequestError',
	);
});

test('oauthResult: GET /outlook/oauth/result?token=', async () => {
	let seen;
	const srv = await listen((req, res) => {
		seen = req.url;
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, email: 'a@b.com', client_state: 'state-1' }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_EMAILS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.emails.oauthResult({ emailProvider: 'outlook', token: 'tok-1', timeout: 5000 });
		assert.equal(out.email, 'a@b.com');
		assert.equal(seen, '/outlook/oauth/result?token=tok-1');
	} finally {
		await srv.close();
	}
});

test('oauthResult: token is required', async () => {
	const sdk = freshSdk({ INSPECTOR_URL: '' });
	await assert.rejects(() => sdk.emails.oauthResult({ emailProvider: 'gmail' }), (e) => e.name === 'ChallengeRequestError');
});

test('accounts: GET /gmail/accounts', async () => {
	let seen;
	const srv = await listen((req, res) => {
		seen = req.url;
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, accounts: [{ email: 'a@b.com' }] }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_EMAILS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.emails.accounts({ emailProvider: 'gmail', timeout: 5000 });
		assert.equal(out.accounts[0].email, 'a@b.com');
		assert.equal(seen, '/gmail/accounts');
	} finally {
		await srv.close();
	}
});

test('disconnect: POST /gmail/accounts/disconnect { email }', async () => {
	let seen;
	const srv = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			seen = { url: req.url, body: JSON.parse(raw || '{}') };
			res.writeHead(200, { 'content-type': 'application/json' });
			res.end(JSON.stringify({ success: true }));
		});
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_EMAILS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.emails.disconnect({ emailProvider: 'gmail', email: 'a@b.com', timeout: 5000 });
		assert.equal(out.success, true);
		assert.equal(seen.url, '/gmail/accounts/disconnect');
		assert.deepEqual(seen.body, { email: 'a@b.com' });
	} finally {
		await srv.close();
	}
});

test('disconnect: throws ChallengeRequestError if the account is not found (404), carries status 404', async () => {
	const srv = await listen((req, res) => {
		res.writeHead(404, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: false, error: 'account not found' }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_EMAILS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.emails.disconnect({ emailProvider: 'gmail', email: 'nope@b.com', timeout: 5000 }),
			(e) => e.name === 'ChallengeRequestError' && e.status === 404,
		);
	} finally {
		await srv.close();
	}
});

test('disconnect: email is required', async () => {
	const sdk = freshSdk({ INSPECTOR_URL: '' });
	await assert.rejects(() => sdk.emails.disconnect({ emailProvider: 'gmail' }), (e) => e.name === 'ChallengeRequestError');
});

test('disconnect: cloudflare is accepted, other providers are rejected', async () => {
	let seen;
	const srv = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			seen = { url: req.url, body: JSON.parse(raw || '{}') };
			res.writeHead(200, { 'content-type': 'application/json' });
			res.end(JSON.stringify({ success: true }));
		});
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_EMAILS_URL: srv.url, INSPECTOR_URL: '' });
		await sdk.emails.disconnect({ emailProvider: 'cloudflare', email: 'a@b.com', timeout: 5000 });
		assert.equal(seen.url, '/cloudflare/accounts/disconnect');
		assert.deepEqual(seen.body, { email: 'a@b.com' });
		await assert.rejects(() => sdk.emails.disconnect({ emailProvider: 'yahoo', email: 'a@b.com' }), (e) => e.name === 'ChallengeRequestError');
		await assert.rejects(() => sdk.emails.oauthStart({ emailProvider: 'cloudflare', returnUrl: 'https://x', clientState: 's' }), (e) => e.name === 'ChallengeRequestError');
	} finally {
		await srv.close();
	}
});

test('listCloudflareDomains: GET /cloudflare/domains', async () => {
	let seen;
	const srv = await listen((req, res) => {
		seen = { method: req.method, url: req.url };
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, domains: ['a.com', 'b.com'] }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_EMAILS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.emails.listCloudflareDomains({ timeout: 5000 });
		assert.deepEqual(out.domains, ['a.com', 'b.com']);
		assert.deepEqual(seen, { method: 'GET', url: '/cloudflare/domains' });
	} finally {
		await srv.close();
	}
});

test('addCloudflareAddress: POST /cloudflare/accounts { email }', async () => {
	let seen;
	const srv = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			seen = { method: req.method, url: req.url, body: JSON.parse(raw || '{}') };
			res.writeHead(201, { 'content-type': 'application/json' });
			res.end(JSON.stringify({ success: true, account: { email: 'a@b.com', email_provider: 'cloudflare' } }));
		});
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_EMAILS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.emails.addCloudflareAddress({ email: 'a@b.com', timeout: 5000 });
		assert.equal(out.account.email_provider, 'cloudflare');
		assert.equal(seen.method, 'POST');
		assert.equal(seen.url, '/cloudflare/accounts');
		assert.deepEqual(seen.body, { email: 'a@b.com' });
	} finally {
		await srv.close();
	}
});

test('addCloudflareAddress: 409 (already registered) throws ChallengeRequestError with status 409; email is required', async () => {
	const srv = await listen((req, res) => {
		res.writeHead(409, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: false, error: 'email is already registered' }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_EMAILS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.emails.addCloudflareAddress({ email: 'a@b.com', timeout: 5000 }),
			(e) => e.name === 'ChallengeRequestError' && e.status === 409,
		);
		await assert.rejects(() => sdk.emails.addCloudflareAddress({}), (e) => e.name === 'ChallengeRequestError');
	} finally {
		await srv.close();
	}
});
