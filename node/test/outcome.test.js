const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const {
	resolveOutcome,
	ChallengeError,
	ChallengeTimeoutError,
	ChallengeProviderError,
	ChallengeNoResultError,
	ChallengeRequestError,
} = require('../src/index.js');

function listen(handler) {
	return new Promise((resolve) => {
		const server = http.createServer(handler);
		server.listen(0, '127.0.0.1', () => resolve({ url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((r) => server.close(r)) }));
	});
}
function freshSdk(env = {}) {
	for (const k of Object.keys(require.cache)) if (k.includes('/clearance-rest-sdk/node/src/')) delete require.cache[k];
	for (const [k, v] of Object.entries(env)) { if (v === '' || v === undefined) delete process.env[k]; else process.env[k] = v; }
	return require('../src/index.js');
}
const json = (res, body, code = 200) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };

test('error hierarchy: all are ChallengeError', () => {
	for (const E of [ChallengeTimeoutError, ChallengeProviderError, ChallengeNoResultError, ChallengeRequestError]) {
		assert.ok(new E('x') instanceof ChallengeError, `${E.name} is not a ChallengeError`);
	}
});

test('resolveOutcome: the first matching rule wins (package shape: [match, Class|tag])', () => {
	const rules = [
		[ d => d.a === 1, ChallengeProviderError ],
		[ () => true, 'ok' ],
	];
	// eşleşme (etiket) → gövdeyi döndür (eski SDK sözleşmesi)
	assert.deepEqual(resolveOutcome({ a: 2 }, rules, { service: 'x' }), { a: 2 });
	// sınıf → fırlat
	assert.throws(() => resolveOutcome({ a: 1 }, rules), ChallengeProviderError);
});

test('resolveOutcome: if no rule matches ChallengeError (Unmatched is converted to ChallengeError)', () => {
	assert.throws(() => resolveOutcome({}, [[() => false, 'ok']]), ChallengeError);
});

test('resolveOutcome: the body is returned for every matching tag', () => {
	assert.deepEqual(resolveOutcome({ code: '42' }, [[() => true, 'done']]), { code: '42' });
});

test('captchas.resolve: request body is captcha_type + snake_case fields, no task wrapper', async () => {
	let received;
	const srv = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => { raw += c; });
		req.on('end', () => {
			received = JSON.parse(raw);
			json(res, { jobId: 'j1', captcha_type: 'turnstile', captcha_provider: 'capsolver', status: 'solved', solution: { token: 'TS_TOKEN' } });
		});
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_CAPTCHAS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.captchas.resolve({
			captchaType: 'turnstile',
			captchaProvider: 'capsolver',
			websiteUrl: 'https://t',
			websiteKey: '0x4AAA',
			enterprisePayload: { sAbc: 'x' },
			timeout: 5000,
		});
		assert.deepEqual(received, {
			captcha_type: 'turnstile',
			captcha_provider: 'capsolver',
			website_url: 'https://t',
			website_key: '0x4AAA',
			enterprise_payload: { sAbc: 'x' },
		});
		assert.equal(out.value, 'TS_TOKEN');
		assert.equal(JSON.stringify(out).includes('"value"'), false, 'value must not be enumerable');
	} finally { await srv.close(); }
});

test('captchas.resolve: without captcha_provider it is absent from the body, captchaType is required', async () => {
	let received;
	const srv = await listen((req, res) => {
		let raw = '';
		req.on('data', (c) => { raw += c; });
		req.on('end', () => { received = JSON.parse(raw); json(res, { status: 'solved', solution: { text: 'abc' } }); });
	});
	try {
		const sdk = freshSdk({ CLEARANCE_REST_CAPTCHAS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(() => sdk.captchas.resolve({ websiteUrl: 'u' }), (e) => e instanceof sdk.ChallengeRequestError);
		const out = await sdk.captchas.resolve({ captchaType: 'image_to_text', image: 'b64' });
		assert.equal('captcha_provider' in received, false);
		assert.equal(out.value, 'abc');
	} finally { await srv.close(); }
});

test('captchas.resolve: status:failed → ChallengeProviderError (provider + error.code)', async () => {
	const srv = await listen((_r, res) => json(res, {
		jobId: 'j1', captcha_type: 'image_to_text', captcha_provider: '2captcha', status: 'failed',
		error: { code: 'ERROR_CAPTCHA_UNSOLVABLE', message: 'unsolvable' },
	}));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_CAPTCHAS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.captchas.resolve({ captchaType: 'image_to_text', image: 'x' }),
			(e) => e instanceof sdk.ChallengeProviderError && e.provider === '2captcha' && e.providerCode === 'ERROR_CAPTCHA_UNSOLVABLE' && e.message === 'unsolvable',
		);
	} finally { await srv.close(); }
});

test('captchas.resolve: status:timeout → ChallengeTimeoutError (jobId/waitedMs ile)', async () => {
	const srv = await listen((_r, res) => json(res, { jobId: 'j2', waitedMs: 90000, captcha_type: 'hcaptcha', captcha_provider: 'nonecap', status: 'timeout' }));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_CAPTCHAS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.captchas.resolve({ captchaType: 'hcaptcha', websiteUrl: 'u', websiteKey: 's' }),
			(e) => e instanceof sdk.ChallengeTimeoutError && e.jobId === 'j2' && e.waitedMs === 90000,
		);
	} finally { await srv.close(); }
});

test('captchas.resolve: solved ama solution yok → ChallengeNoResultError', async () => {
	const srv = await listen((_r, res) => json(res, { status: 'solved' }));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_CAPTCHAS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(() => sdk.captchas.resolve({ captchaType: 'turnstile', websiteUrl: 'u', websiteKey: 'k' }), (e) => e instanceof sdk.ChallengeNoResultError);
	} finally { await srv.close(); }
});

test('captchas.resolve: HTTP 400 (contract violation) → ChallengeRequestError, with the server message', async () => {
	const srv = await listen((_r, res) => json(res, { success: false, error: 'website_key is required for turnstile' }, 400));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_CAPTCHAS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.captchas.resolve({ captchaType: 'turnstile', websiteUrl: 'u' }),
			(e) => e instanceof sdk.ChallengeRequestError && /website_key is required/.test(e.message),
		);
	} finally { await srv.close(); }
});

test('captchas.resolve: .value — token/text; null for a structured solution, solution is read directly', async () => {
	const srv = await listen((_r, res) => json(res, { status: 'solved', solution: { challenge: 'c', validate: 'v', seccode: 's' } }));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_CAPTCHAS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.captchas.resolve({ captchaType: 'geetest_v3', websiteUrl: 'u', gt: 'g', challenge: 'c' });
		assert.equal(out.value, null);
		assert.deepEqual(out.solution, { challenge: 'c', validate: 'v', seccode: 's' });
	} finally { await srv.close(); }
});

test('emails.wait: code_regex given, no code → ChallengeNoResultError', async () => {
	const srv = await listen((_r, res) => json(res, { code: null, from: 'a@b.c', subject: 's', text: 't' }));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_EMAILS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.emails.wait({ emailAccount: 'x@y.z', codeRegex: '\\d{6}', timeout: 5000 }),
			(e) => e instanceof sdk.ChallengeNoResultError,
		);
		// requireCode:false → dönüyor
		const out = await sdk.emails.wait({ emailAccount: 'x@y.z', codeRegex: '\\d{6}', requireCode: false, timeout: 5000 });
		assert.equal(out.code, null);
	} finally { await srv.close(); }
});

test('numbers.wait: returns the code if present', async () => {
	const srv = await listen((_r, res) => json(res, { success: true, code: '123456', body: 'x' }));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.wait({ number: '+1', codeRegex: '\\d{6}', timeout: 5000 });
		assert.equal(out.code, '123456');
	} finally { await srv.close(); }
});
