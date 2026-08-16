const test = require('node:test');
const assert = require('node:assert/strict');
const { create_client } = require('../src/index');

test('create_client: config verilmezse yalnızca varsayılan üç servis (hcaptcha hariç) kurulur', () => {
	const client = create_client();

	assert.ok(client.captchas);
	assert.ok(client.emails);
	assert.ok(client.numbers);
	assert.equal(client.hcaptcha, undefined);
});

test('create_client: base_url verilen hcaptcha da kurulur', () => {
	const client = create_client({ hcaptcha: { base_url: 'https://hcaptcha.internal.example' } });

	assert.ok(client.hcaptcha);
	assert.equal(typeof client.hcaptcha.resolve, 'function');
});

test('create_client: servis config\'i override edilebilir (base_url değişir)', async () => {
	const client = create_client({ captchas: { base_url: 'http://127.0.0.1:1' } });

	await assert.rejects(() => client.captchas.health());
});
