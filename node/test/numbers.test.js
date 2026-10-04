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

function jsonServer(status, body) {
	return listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			res._seen = { method: req.method, url: req.url, headers: req.headers, body: raw };
			res.writeHead(status, { 'content-type': 'application/json' });
			res.end(JSON.stringify(typeof body === 'function' ? body(req, raw) : body));
		});
	});
}

test('rent: POST /providers/herosms/rent, body snake_case + X-API-Key', async () => {
	let seen;
	const srv = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			seen = { method: req.method, url: req.url, headers: req.headers, body: JSON.parse(raw || '{}') };
			res.writeHead(200, { 'content-type': 'application/json' });
			res.end(JSON.stringify({ success: true, number: { sid: 'abc', number_provider: 'herosms', phoneNumber: '+62999' } }));
		});
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, CLEARANCE_REST_API_KEY: 'k', INSPECTOR_URL: '' });
		const out = await sdk.numbers.rent({ service: 'afp', country: 6, maxPrice: 0.3, timeout: 5000 });
		assert.equal(out.number.sid, 'abc');
		assert.equal(seen.method, 'POST');
		assert.equal(seen.url, '/providers/herosms/rent');
		assert.equal(seen.headers['x-api-key'], 'k');
		assert.deepEqual(seen.body, { service: 'afp', country: 6, max_price: 0.3 });
	} finally {
		await srv.close();
	}
});

test('rent: herosms required parameters are checked on the client side', async () => {
	const sdk = freshSdk({ INSPECTOR_URL: '' });
	await assert.rejects(() => sdk.numbers.rent({ country: 6 }), (e) => e.name === 'ChallengeRequestError');
	await assert.rejects(() => sdk.numbers.rent({ service: 'afp' }), (e) => e.name === 'ChallengeRequestError');
});

test('release: POST /release { sid }', async () => {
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
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.release({ sid: 'uuid-1', timeout: 5000 });
		assert.equal(out.success, true);
		assert.equal(seen.url, '/release');
		assert.deepEqual(seen.body, { sid: 'uuid-1' });
	} finally {
		await srv.close();
	}
});

test('list: GET /list?sync=true', async () => {
	let seen;
	const srv = await listen((req, res) => {
		seen = req.url;
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, numbers: [{ sid: 'a', number_provider: 'herosms' }] }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.list({ sync: true, timeout: 5000 });
		assert.equal(out.numbers[0].number_provider, 'herosms');
		assert.equal(seen, '/list?sync=true');
	} finally {
		await srv.close();
	}
});

test('prices: country + service query string', async () => {
	let seen;
	const srv = await listen((req, res) => {
		seen = req.url;
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, prices: { cost: 0.2, count: 10 } }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.prices({ country: 6, service: 'afp', timeout: 5000 });
		assert.equal(out.prices.count, 10);
		assert.ok(seen.startsWith('/providers/herosms/prices?'));
		assert.ok(seen.includes('country=6'));
		assert.ok(seen.includes('service=afp'));
	} finally {
		await srv.close();
	}
});

test('rentCheapest: after the stock check calls rent() WITHOUT maxPrice (the worker finds its own base price)', async () => {
	const seen = [];
	const srv = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			seen.push({ method: req.method, url: req.url, body: raw ? JSON.parse(raw) : null });

			if (req.url.startsWith('/providers/herosms/prices')) {
				res.writeHead(200, { 'content-type': 'application/json' });
				res.end(JSON.stringify({
					success: true,
					prices: { country: 6, service: 'afp', cost: 0.3, count: 12, physicalCount: 0 },
				}));
				return;
			}

			res.writeHead(200, { 'content-type': 'application/json' });
			res.end(JSON.stringify({ success: true, number: { sid: 'abc', number_provider: 'herosms', phoneNumber: '+62999' } }));
		});
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.rentCheapest({ service: 'afp', country: 6, timeout: 5000 });

		assert.equal(out.number.sid, 'abc');
		assert.equal(seen.length, 2);
		assert.ok(seen[0].url.startsWith('/providers/herosms/prices'));
		assert.equal(seen[1].url, '/providers/herosms/rent');
		assert.deepEqual(seen[1].body, { service: 'afp', country: 6 });
	} finally {
		await srv.close();
	}
});

test('rentCheapest: throws ChallengeRequestError without ever calling rent() when there is no stock (count=0)', async () => {
	let rentCalled = false;
	const srv = await listen((req, res) => {
		if (req.url.startsWith('/providers/herosms/rent')) rentCalled = true;
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({
			success: true,
			prices: { country: 6, service: 'afp', cost: 0.3, count: 0, physicalCount: 0 },
		}));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.numbers.rentCheapest({ service: 'afp', country: 6, timeout: 5000 }),
			(e) => e.name === 'ChallengeRequestError',
		);
		assert.equal(rentCalled, false);
	} finally {
		await srv.close();
	}
});

test('availables: GET /providers/twilio/availables?country=&sms=&voice=', async () => {
	let seen;
	const srv = await listen((req, res) => {
		seen = req.url;
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, numbers: [{ phoneNumber: '+14155550100' }] }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.availables({ country: 'US', sms: true, voice: true, timeout: 5000 });
		assert.equal(out.numbers[0].phoneNumber, '+14155550100');
		assert.ok(seen.startsWith('/providers/twilio/availables?'));
		assert.ok(seen.includes('country=US'));
		assert.ok(seen.includes('sms=true'));
		assert.ok(seen.includes('voice=true'));
	} finally {
		await srv.close();
	}
});

test('availables: country is required', async () => {
	const sdk = freshSdk({ INSPECTOR_URL: '' });
	await assert.rejects(() => sdk.numbers.availables({}), (e) => e.name === 'ChallengeRequestError');
});

test('operators: GET /providers/herosms/operators?country=', async () => {
	let seen;
	const srv = await listen((req, res) => {
		seen = req.url;
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, operators: { 6: ['telkomsel'] } }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.operators({ country: 6, timeout: 5000 });
		assert.deepEqual(out.operators['6'], ['telkomsel']);
		assert.equal(seen, '/providers/herosms/operators?country=6');
	} finally {
		await srv.close();
	}
});

test('resend: POST /providers/herosms/resend { sid }', async () => {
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
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.resend({ sid: 'uuid-1', timeout: 5000 });
		assert.equal(out.success, true);
		assert.equal(seen.url, '/providers/herosms/resend');
		assert.deepEqual(seen.body, { sid: 'uuid-1' });
	} finally {
		await srv.close();
	}
});

test('resend: sid is required', async () => {
	const sdk = freshSdk({ INSPECTOR_URL: '' });
	await assert.rejects(() => sdk.numbers.resend({}), (e) => e.name === 'ChallengeRequestError');
});

test('claimToken: POST /providers/mobile/claim/rest?preview=true { label }', async () => {
	let seen;
	const srv = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			seen = { url: req.url, body: JSON.parse(raw || '{}') };
			res.writeHead(200, { 'content-type': 'application/json' });
			res.end(JSON.stringify({ success: true, token: 't-1', expires_at: 1, qr_payload: 'x' }));
		});
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.claimToken({ label: 'agency-1', preview: true, timeout: 5000 });
		assert.equal(out.token, 't-1');
		assert.equal(seen.url, '/providers/mobile/claim/rest?preview=true');
		assert.deepEqual(seen.body, { label: 'agency-1' });
	} finally {
		await srv.close();
	}
});

test('claimSocketUrl: gets a ticket with POST /providers/mobile/claim/ticket, the URL carries only mobile_claim_ticket', async () => {
	let seen;
	const srv = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			seen = { method: req.method, url: req.url, headers: req.headers, body: JSON.parse(raw || '{}') };
			res.writeHead(200, { 'content-type': 'application/json' });
			res.end(JSON.stringify({ success: true, mobile_claim_ticket: 'cst_abc', expires_at: 1, ttl_ms: 60000 }));
		});
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, CLEARANCE_REST_API_KEY: 'k', INSPECTOR_URL: '' });
		const url = await sdk.numbers.claimSocketUrl({ label: 'agency-1', timeout: 5000 });

		assert.equal(seen.method, 'POST');
		assert.equal(seen.url, '/providers/mobile/claim/ticket');
		assert.equal(seen.headers['x-api-key'], 'k');
		assert.deepEqual(seen.body, { label: 'agency-1' });
		assert.equal(url, `${srv.url.replace(/^http/, 'ws')}/providers/mobile/claim/socket?mobile_claim_ticket=cst_abc`);
		assert.ok(!url.includes('api_key'), 'the URL must not carry the API key');
	} finally {
		await srv.close();
	}
});

test('downloadApkUrl: builds the URL without making an HTTP request', () => {
	const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: 'https://api.clearance.rest/numbers', INSPECTOR_URL: '' });
	assert.equal(sdk.numbers.downloadApkUrl(), 'https://api.clearance.rest/numbers/providers/mobile/download_apk');
});

