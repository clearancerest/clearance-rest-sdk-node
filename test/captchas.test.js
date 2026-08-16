const test = require('node:test');
const assert = require('node:assert/strict');
const create_stub_server = require('./helpers/stub_server');
const create_service = require('../src/client/create_service');
const captchas = require('../src/captchas');
const { ProviderError } = require('../src/errors');

// `t.after` kullanıyoruz ki bir assertion testin ortasında başarısız olsa
// bile stub sunucusu kapansın — kapanmazsa açık kalan bir keep-alive
// olmayan soket bile process'in normal çıkışını engellemez ama sunucunun
// kendisi (listen) açık kaldığı sürece event loop'u meşgul eder.
const start_client = ( t, respond ) => {
	const stub = create_stub_server();
	const bodies = [];

	stub.set_handler(( req, res, raw_body ) => {
		const parsed = JSON.parse(raw_body);
		bodies.push(parsed);
		respond(parsed, res, bodies.length);
	});

	t.after(() => stub.close());

	return stub.listen().then(( base_url ) => ({
		client: captchas(create_service('captchas', base_url)),
		bodies,
	}));
};

test('captchas.solve_turnstile: başarı gövdeyi doğru üretir ve token döner', async ( t ) => {
	const { client, bodies } = await start_client(t, ( body, res ) => {
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ jobId: '1', waitedMs: 10, errorId: 0, solution: { token: 'tok-123' } }));
	});

	const token = await client.solve_turnstile({ website_url: 'https://visa.example/login', website_key: 'k' });

	assert.equal(token, 'tok-123');
	assert.equal(bodies[0].provider, 'capsolver');
	assert.equal(bodies[0].task.type, 'AntiTurnstileTaskProxyLess');
	assert.equal(bodies[0].task.websiteKey, 'k');
});

test('captchas.solve_turnstile: timeout null döner', async ( t ) => {
	const { client } = await start_client(t, ( body, res ) => {
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ jobId: '1', waitedMs: 999, error: 'timeout' }));
	});

	assert.equal(await client.solve_turnstile({ website_url: 'https://x', website_key: 'k' }), null);
});

test('captchas.solve_turnstile: errorId ProviderError fırlatır', async ( t ) => {
	const { client } = await start_client(t, ( body, res ) => {
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ jobId: '1', errorId: 1, errorCode: 'ERROR_X', errorDescription: 'capsolver patladı' }));
	});

	await assert.rejects(
		() => client.solve_turnstile({ website_url: 'https://x', website_key: 'k' }),
		( err ) => {
			assert.ok(err instanceof ProviderError);
			assert.equal(err.message, 'capsolver patladı');
			return true;
		},
	);
});

test('captchas.solve_cloudflare: html/user_agent zorunlu, cookies map\'ten string\'e normalize edilir', async ( t ) => {
	const { client, bodies } = await start_client(t, ( body, res ) => {
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({
			jobId: '1', errorId: 0,
			solution: { token: 'cf-tok', cookies: { cf_clearance: 'abc', extra: 'def' }, userAgent: 'UA/1' },
		}));
	});

	await assert.rejects(() => client.solve_cloudflare({ website_url: 'https://x' }), /user_agent zorunludur/);
	await assert.rejects(() => client.solve_cloudflare({ website_url: 'https://x', user_agent: 'UA/0' }), /html zorunludur/);

	const result = await client.solve_cloudflare({ website_url: 'https://x', user_agent: 'UA/0', html: '<html></html>' });

	assert.equal(result.token, 'cf-tok');
	assert.equal(result.cookies, 'cf_clearance=abc; extra=def');
	assert.equal(result.user_agent, 'UA/1');
	assert.equal(bodies[0].task.type, 'AntiCloudflareTask');
});

test('captchas.solve_hcaptcha: status solved değilse ProviderError fırlatır', async ( t ) => {
	const { client } = await start_client(t, ( body, res ) => {
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ jobId: '1', status: 'failed' }));
	});

	await assert.rejects(() => client.solve_hcaptcha({ page_url: 'https://x', sitekey: 'sk' }), ProviderError);
});

test('captchas.solve_image: 2captcha ERROR_ öneki ProviderError fırlatır', async ( t ) => {
	const { client } = await start_client(t, ( body, res ) => {
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ jobId: '1', code: 'ERROR_ZERO_BALANCE' }));
	});

	await assert.rejects(() => client.solve_image({ body: 'base64...' }), ProviderError);
});

test('captchas.resolve: task zorunludur', async ( t ) => {
	const { client } = await start_client(t, ( body, res ) => { res.writeHead(200); res.end('{}'); });

	await assert.rejects(() => client.resolve({ provider: 'capsolver' }), /task zorunludur/);
});
