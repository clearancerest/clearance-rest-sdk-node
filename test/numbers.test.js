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

test('wait: 409 NUMBER_EXPIRED -> ChallengeRequestError, timeout DEĞİL', async () => {
	const srv = await jsonServer(409, { success: false, error: 'numara artık müsait değil', code: 'NUMBER_EXPIRED' });
	try {
		const sdk = freshSdk({ CHALLENGES_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.numbers.wait({ number: '+62999', timeout: 5000 }),
			(err) =>
				err instanceof sdk.ChallengeRequestError &&
				!(err instanceof sdk.ChallengeTimeoutError) &&
				err.data?.code === 'NUMBER_EXPIRED',
		);
	} finally {
		await srv.close();
	}
});

test('rentCheapest: offers().bestAvailable ile rent() çağırır, marketLowest DEĞİL', async () => {
	const seen = [];
	const srv = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			seen.push({ method: req.method, url: req.url, body: raw ? JSON.parse(raw) : null });

			if (req.url.startsWith('/providers/herosms/offers')) {
				res.writeHead(200, { 'content-type': 'application/json' });
				res.end(JSON.stringify({
					success: true,
					offers: {
						country: 6, service: 'afp',
						retailPrice: 0.5, bestAvailable: 0.3, marketLowest: 0.1,
						count: 12, offers: [{ price: 0.3, count: 12 }, { price: 0.5, count: 40 }],
					},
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
		assert.ok(seen[0].url.startsWith('/providers/herosms/offers'));
		assert.equal(seen[1].url, '/providers/herosms/rent');
		assert.deepEqual(seen[1].body, { service: 'afp', country: 6, max_price: 0.3 });
	} finally {
		await srv.close();
	}
});

test('rentCheapest: bestAvailable yoksa offers[0].price kullanılır', async () => {
	const seen = [];
	const srv = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => (raw += c));
		req.on('end', () => {
			seen.push({ url: req.url, body: raw ? JSON.parse(raw) : null });

			if (req.url.startsWith('/providers/herosms/offers')) {
				res.writeHead(200, { 'content-type': 'application/json' });
				res.end(JSON.stringify({
					success: true,
					offers: { country: 6, service: 'afp', count: 5, offers: [{ price: 0.4, count: 5 }] },
				}));
				return;
			}

			res.writeHead(200, { 'content-type': 'application/json' });
			res.end(JSON.stringify({ success: true, number: { sid: 'xyz' } }));
		});
	});
	try {
		const sdk = freshSdk({ CHALLENGES_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		await sdk.numbers.rentCheapest({ service: 'afp', country: 6, timeout: 5000 });

		assert.deepEqual(seen[1].body, { service: 'afp', country: 6, max_price: 0.4 });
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
			offers: { country: 6, service: 'afp', count: 0, offers: [] },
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
