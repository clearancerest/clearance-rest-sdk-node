const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

// SDK CommonJS — env'i require'dan ÖNCE ayarlayabilmek için modül cache'ini temizler.
function freshSdk(env = {}) {
	for (const k of Object.keys(require.cache)) {
		if (k.includes('/sqaft-challenges-sdk/src/')) delete require.cache[k];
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

test('rent: POST /providers/herosms/rent, body snake_case + X-Project-Key', async () => {
	let seen;
	const srv = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			seen = { method: req.method, url: req.url, headers: req.headers, body: JSON.parse(raw || '{}') };
			res.writeHead(200, { 'content-type': 'application/json' });
			res.end(JSON.stringify({ success: true, number: { sid: 'abc', provider: 'herosms', phoneNumber: '+62999' } }));
		});
	});
	try {
		const sdk = freshSdk({ CHALLENGES_NUMBERS_URL: srv.url, CHALLENGES_PROJECT_KEY: 'k', INSPECTOR_URL: '' });
		const out = await sdk.numbers.rent({ service: 'afp', country: 6, maxPrice: 0.3, timeout: 5000 });
		assert.equal(out.number.sid, 'abc');
		assert.equal(seen.method, 'POST');
		assert.equal(seen.url, '/providers/herosms/rent');
		assert.equal(seen.headers['x-project-key'], 'k');
		assert.deepEqual(seen.body, { service: 'afp', country: 6, max_price: 0.3 });
	} finally {
		await srv.close();
	}
});

test('rent: herosms zorunlu parametreler istemci tarafında kontrol edilir', async () => {
	const sdk = freshSdk({ INSPECTOR_URL: '' });
	await assert.rejects(() => sdk.numbers.rent({ country: 6 }), (e) => e.name === 'ChallengeRequestError');
	await assert.rejects(() => sdk.numbers.rent({ service: 'afp' }), (e) => e.name === 'ChallengeRequestError');
});

test('release: POST /numbers/release { sid }', async () => {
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
		const sdk = freshSdk({ CHALLENGES_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.release({ sid: 'uuid-1', timeout: 5000 });
		assert.equal(out.success, true);
		assert.equal(seen.url, '/numbers/release');
		assert.deepEqual(seen.body, { sid: 'uuid-1' });
	} finally {
		await srv.close();
	}
});

test('list: GET /numbers/list?sync=true', async () => {
	let seen;
	const srv = await listen((req, res) => {
		seen = req.url;
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, numbers: [{ sid: 'a', provider: 'herosms' }] }));
	});
	try {
		const sdk = freshSdk({ CHALLENGES_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.list({ sync: true, timeout: 5000 });
		assert.equal(out.numbers[0].provider, 'herosms');
		assert.equal(seen, '/numbers/list?sync=true');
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
		const sdk = freshSdk({ CHALLENGES_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.prices({ country: 6, service: 'afp', timeout: 5000 });
		assert.equal(out.prices.count, 10);
		assert.ok(seen.startsWith('/providers/herosms/prices?'));
		assert.ok(seen.includes('country=6'));
		assert.ok(seen.includes('service=afp'));
	} finally {
		await srv.close();
	}
});

test('rentCheapest: ilk denemede prices().cost üzerine tampon eklenmiş maxPrice ile rent() çağırır', async () => {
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
			res.end(JSON.stringify({ success: true, number: { sid: 'abc', provider: 'herosms', phoneNumber: '+62999' } }));
		});
	});
	try {
		const sdk = freshSdk({ CHALLENGES_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.rentCheapest({ service: 'afp', country: 6, timeout: 5000 });

		assert.equal(out.number.sid, 'abc');
		assert.equal(seen.length, 2);
		assert.ok(seen[0].url.startsWith('/providers/herosms/prices'));
		assert.equal(seen[1].url, '/providers/herosms/rent');
		assert.deepEqual(seen[1].body, { service: 'afp', country: 6, max_price: 0.36 });
	} finally {
		await srv.close();
	}
});

test('rentCheapest: stok yoksa (count=0) rent() hiç çağrılmadan ChallengeRequestError fırlatır', async () => {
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
		const sdk = freshSdk({ CHALLENGES_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.numbers.rentCheapest({ service: 'afp', country: 6, timeout: 5000 }),
			(e) => e.name === 'ChallengeRequestError',
		);
		assert.equal(rentCalled, false);
	} finally {
		await srv.close();
	}
});

test('rentCheapest: ilk maxPrice NO_NUMBERS alırsa katlanarak artan tavanla tekrar dener', async () => {
	const seen = [];
	let rentAttempts = 0;
	const srv = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			seen.push({ method: req.method, url: req.url, body: raw ? JSON.parse(raw) : null });

			if (req.url.startsWith('/providers/herosms/prices')) {
				res.writeHead(200, { 'content-type': 'application/json' });
				res.end(JSON.stringify({
					success: true,
					prices: { country: 62, service: 'afp', cost: 0.12, count: 6402, physicalCount: 0 },
				}));
				return;
			}

			rentAttempts += 1;
			// gerçek Hero SMS davranışı: cost*1.2 (0.14) NO_NUMBERS, cost*2 (0.24) tutar.
			if (rentAttempts === 1) {
				res.writeHead(200, { 'content-type': 'application/json' });
				res.end(JSON.stringify({ success: false, error: 'hero-sms NO_NUMBERS: Numbers Not Found. Try Later' }));
				return;
			}
			res.writeHead(200, { 'content-type': 'application/json' });
			res.end(JSON.stringify({ success: true, number: { sid: 'xyz', provider: 'herosms', phoneNumber: '+90536' } }));
		});
	});
	try {
		const sdk = freshSdk({ CHALLENGES_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.rentCheapest({ service: 'afp', country: 62, timeout: 5000 });

		assert.equal(out.number.sid, 'xyz');
		assert.equal(rentAttempts, 2);
		const rentCalls = seen.filter((s) => s.url === '/providers/herosms/rent');
		assert.deepEqual(rentCalls[0].body, { service: 'afp', country: 62, max_price: 0.14 });
		assert.deepEqual(rentCalls[1].body, { service: 'afp', country: 62, max_price: 0.24 });
	} finally {
		await srv.close();
	}
});

test('rentCheapest: NO_NUMBERS dışındaki hatada tekrar denemeden fırlatır', async () => {
	let rentAttempts = 0;
	const srv = await listen((req, res) => {
		if (req.url.startsWith('/providers/herosms/prices')) {
			res.writeHead(200, { 'content-type': 'application/json' });
			res.end(JSON.stringify({
				success: true,
				prices: { country: 62, service: 'afp', cost: 0.12, count: 6402, physicalCount: 0 },
			}));
			return;
		}
		rentAttempts += 1;
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: false, error: 'hero-sms NO_BALANCE' }));
	});
	try {
		const sdk = freshSdk({ CHALLENGES_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.numbers.rentCheapest({ service: 'afp', country: 62, timeout: 5000 }),
			(e) => e.message.includes('NO_BALANCE'),
		);
		assert.equal(rentAttempts, 1);
	} finally {
		await srv.close();
	}
});
