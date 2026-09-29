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

test('hata hiyerarşisi: hepsi ChallengeError', () => {
	for (const E of [ChallengeTimeoutError, ChallengeProviderError, ChallengeNoResultError, ChallengeRequestError]) {
		assert.ok(new E('x') instanceof ChallengeError, `${E.name} ChallengeError değil`);
	}
});

test('resolveOutcome: ilk eşleşen kural kazanır (paket şekli: [match, Class|tag])', () => {
	const rules = [
		[ d => d.a === 1, ChallengeProviderError ],
		[ () => true, 'ok' ],
	];
	// eşleşme (etiket) → gövdeyi döndür (eski SDK sözleşmesi)
	assert.deepEqual(resolveOutcome({ a: 2 }, rules, { service: 'x' }), { a: 2 });
	// sınıf → fırlat
	assert.throws(() => resolveOutcome({ a: 1 }, rules), ChallengeProviderError);
});

test('resolveOutcome: hiç kural eşleşmezse ChallengeError (Unmatched → ChallengeError\'a çevrilir)', () => {
	assert.throws(() => resolveOutcome({}, [[() => false, 'ok']]), ChallengeError);
});

test('resolveOutcome: her eşleşen etikette gövde döner', () => {
	assert.deepEqual(resolveOutcome({ code: '42' }, [[() => true, 'done']]), { code: '42' });
});

test('captchas.resolve: 2captcha code:ERROR_ → ChallengeProviderError', async () => {
	const srv = await listen((_r, res) => json(res, { jobId: 'j1', id: '99', code: 'ERROR_CAPTCHA_UNSOLVABLE' }));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_CAPTCHAS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.captchas.resolve({ captchaProvider: '2captcha', task: { type: 'ImageToTextTask', body: 'x' } }),
			(e) => e instanceof sdk.ChallengeProviderError && e.provider === '2captcha' && e.providerCode === 'ERROR_CAPTCHA_UNSOLVABLE',
		);
	} finally { await srv.close(); }
});

test('captchas.resolve: 2captcha başarı → .value = code', async () => {
	const srv = await listen((_r, res) => json(res, { jobId: 'j1', id: '99', code: 'abc123' }));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_CAPTCHAS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.captchas.resolve({ captchaProvider: '2captcha', task: { type: 'ImageToTextTask', body: 'x' } });
		assert.equal(out.value, 'abc123');
	} finally { await srv.close(); }
});

test('captchas.resolve: capsolver errorId → ChallengeProviderError', async () => {
	const srv = await listen((_r, res) => json(res, { errorId: 1, errorCode: 'ERROR_KEY_DENIED_ACCESS', errorDescription: 'key bad' }));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_CAPTCHAS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.captchas.resolve({ captchaProvider: 'capsolver', task: { type: 'AntiTurnstileTaskProxyLess' } }),
			(e) => e instanceof sdk.ChallengeProviderError && e.providerCode === 'ERROR_KEY_DENIED_ACCESS',
		);
	} finally { await srv.close(); }
});

test('captchas.resolve: nonecap status:timeout → ChallengeTimeoutError', async () => {
	const srv = await listen((_r, res) => json(res, { jobId: 'j2', waitedMs: 90000, status: 'timeout' }));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_CAPTCHAS_URL: srv.url, INSPECTOR_URL: '' });
		await assert.rejects(
			() => sdk.captchas.resolve({ captchaProvider: 'nonecap-browser', task: { sitekey: 's', url: 'u' } }),
			(e) => e instanceof sdk.ChallengeTimeoutError && e.jobId === 'j2',
		);
	} finally { await srv.close(); }
});

test('captchas.resolve: başarı → .value normalize (turnstile)', async () => {
	const srv = await listen((_r, res) => json(res, { solution: { token: 'TS_TOKEN' } }));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_CAPTCHAS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.captchas.resolve({ captchaProvider: 'capsolver', task: { type: 'x' } });
		assert.equal(out.value, 'TS_TOKEN');
		assert.equal(JSON.stringify(out).includes('value'), false, 'value enumerable olmamalı');
	} finally { await srv.close(); }
});

test('captchas.resolve: başarı → .value normalize (nonecap üst-seviye token)', async () => {
	const srv = await listen((_r, res) => json(res, { token: 'NC_TOKEN', status: 'solved' }));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_CAPTCHAS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.captchas.resolve({ captchaProvider: 'nonecap-browser', task: { sitekey: 's', url: 'u' } });
		assert.equal(out.value, 'NC_TOKEN');
	} finally { await srv.close(); }
});

test('emails.wait: code_regex verildi, kod yok → ChallengeNoResultError', async () => {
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

test('numbers.wait: kod varsa döner', async () => {
	const srv = await listen((_r, res) => json(res, { success: true, code: '123456', body: 'x' }));
	try {
		const sdk = freshSdk({ CLEARANCE_REST_NUMBERS_URL: srv.url, INSPECTOR_URL: '' });
		const out = await sdk.numbers.wait({ number: '+1', codeRegex: '\\d{6}', timeout: 5000 });
		assert.equal(out.code, '123456');
	} finally { await srv.close(); }
});
