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
				// closeAllConnections: impit bağlantı havuzunu dispose etmediğimiz testlerde
				// (deadline/abort) asılı kalan soketleri zorla kapatır — aksi halde
				// server.close() ~30sn OS soket timeout'unu bekler.
				close: () => new Promise((r) => { server.closeAllConnections?.(); server.close(r); }),
			});
		});
	});
}

test('X-Service-Timeout + X-API-Key header is sent', async () => {
	let seen;
	const srv = await listen((req, res) => {
		seen = req.headers;
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, code: '123456' }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, CLEARANCE_REST_API_KEY: 'test-key', INSPECTOR_URL: '' });
		const out = await sdk.numbers.wait({ number: '+1', timeout: 5000 });
		assert.equal(out.code, '123456');
		assert.equal(seen['x-service-timeout'], '5000');
		assert.equal(seen['x-api-key'], 'test-key');
		assert.equal(seen['x-project-key'], undefined);
	} finally {
		await srv.close();
	}
});

test('no header is added without CLEARANCE_REST_API_KEY', async () => {
	let seen;
	const srv = await listen((req, res) => {
		seen = req.headers;
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_EMAILS_URL: srv.url, CLEARANCE_REST_API_KEY: '', INSPECTOR_URL: '' });
		await sdk.emails.wait({ emailAccount: 'x@y.z', timeout: 5000 });
		assert.equal(seen['x-api-key'], undefined);
	} finally {
		await srv.close();
	}
});

test('server {error:"timeout"} → ChallengeTimeoutError', async () => {
	const srv = await listen((req, res) => {
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: false, error: 'timeout', waitedMs: 4000 }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.numbers.wait({ number: '+1', timeout: 5000 }),
			(err) => err.name === 'ChallengeTimeoutError' && err.waitedMs === 4000,
		);
	} finally {
		await srv.close();
	}
});

test('client deadline in effect: the server never responds → an error in a reasonable time', async () => {
	const srv = await listen(() => {}); // asla yanıtlamaz
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const started = Date.now();
		await assert.rejects(
			() => sdk.numbers.wait({ number: '+1', timeout: 100, signal: AbortSignal.timeout(800) }),
			(err) => err instanceof sdk.ChallengeError,
		);
		assert.ok(Date.now() - started < 5000, 'the deadline did not work');
	} finally {
		await srv.close();
	}
});

test('cancelled by the caller with AbortSignal → ChallengeRequestError', async () => {
	const srv = await listen(() => {});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const ac = new AbortController();
		setTimeout(() => ac.abort(), 50);
		await assert.rejects(
			() => sdk.numbers.wait({ number: '+1', timeout: 30000, signal: ac.signal }),
			(err) => err.name === 'ChallengeRequestError' && err instanceof sdk.ChallengeError,
		);
	} finally {
		await srv.close();
	}
});

test('monitoring: /api/ingest is called when INSPECTOR_URL is given', async () => {
	const batches = [];
	const inspector = await listen((req, res) => {
		let b = '';
		req.on('data', (c) => (b += c));
		req.on('end', () => {
			try { batches.push(JSON.parse(b)); } catch { /* ignore */ }
			res.writeHead(200, { 'content-type': 'application/json' });
			res.end('{"ok":true}');
		});
	});
	const api = await listen((req, res) => {
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, code: '999' }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: api.url, INSPECTOR_URL: inspector.url, INSPECTOR_KEY: '' });
		await sdk.numbers.wait({ number: '+1', timeout: 5000 });
		await sdk.flush();
		await new Promise((r) => setTimeout(r, 300));
		await sdk.flush();

		const events = batches.flatMap((b) => b.events || []);
		const types = new Set(events.map((e) => e.type));
		assert.ok(types.has('request'), `no request event (seen: ${[...types]})`);
		assert.ok(types.has('settled'), 'settled event yok');
		assert.equal(batches[0].service, 'clearance-rest-sdk');
		const reqEvt = events.find((e) => e.type === 'request');
		assert.equal(reqEvt.labels.op, 'numbers.wait');
	} finally {
		await api.close();
		await inspector.close();
	}
});

// Inspector'a giden `request` event'inin `labels`'ını döndüren yardımcı — yukarıdaki
// monitoring testiyle aynı kurulum.
async function captureRequestLabels(envExtra, call) {
	const batches = [];
	const inspector = await listen((req, res) => {
		let b = '';
		req.on('data', (c) => (b += c));
		req.on('end', () => {
			try { batches.push(JSON.parse(b)); } catch { /* ignore */ }
			res.writeHead(200, { 'content-type': 'application/json' });
			res.end('{"ok":true}');
		});
	});
	const api = await listen((req, res) => {
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, code: '999' }));
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: api.url, INSPECTOR_URL: inspector.url, INSPECTOR_KEY: '', ...envExtra });
		await call(sdk);
		await sdk.flush();
		await new Promise((r) => setTimeout(r, 300));
		await sdk.flush();
		const events = batches.flatMap((b) => b.events || []);
		return events.find((e) => e.type === 'request')?.labels ?? {};
	} finally {
		await api.close();
		await inspector.close();
	}
}

test('labels: options.labels is carried to the inspector event, op is not overridden', async () => {
	const labels = await captureRequestLabels({}, (sdk) => sdk.numbers.wait({
		number: '+1',
		timeout: 5000,
		labels: { account_id: 'acc_123', mission_code: 'deu', op: 'ezme-denemesi' },
	}));
	assert.equal(labels.account_id, 'acc_123');
	assert.equal(labels.mission_code, 'deu');
	assert.equal(labels.op, 'numbers.wait');
});

test('labels: the with_labels context is merged into the SDK request', async () => {
	const labels = await captureRequestLabels({}, (sdk) => sdk.with_labels(
		{ account_id: 'acc_456', mission_code: 'fra' },
		() => sdk.numbers.wait({ number: '+1', timeout: 5000 }),
	));
	assert.equal(labels.account_id, 'acc_456');
	assert.equal(labels.mission_code, 'fra');
	assert.equal(labels.op, 'numbers.wait');
});
