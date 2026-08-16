const test = require('node:test');
const assert = require('node:assert/strict');
const { with_network_retry, is_transient_network_error } = require('../src/client/retry');

test('is_transient_network_error yalnızca geçici ağ hatalarını tanır', () => {
	assert.equal(is_transient_network_error({ code: 'ECONNRESET' }), true);
	assert.equal(is_transient_network_error({ message: 'socket hang up' }), true);
	assert.equal(is_transient_network_error(new Error('rastgele bir hata')), false);
	assert.equal(is_transient_network_error(null), false);
});

test('with_network_retry geçici hatada tekrar dener, sonunda başarır', async () => {
	let attempts = 0;

	const result = await with_network_retry(async () => {
		attempts++;
		if(attempts < 3) throw Object.assign(new Error('boom'), { code: 'ECONNRESET' });
		return 'ok';
	}, { max_retries: 3, delay_ms: 1 });

	assert.equal(result, 'ok');
	assert.equal(attempts, 3);
});

test('with_network_retry geçici olmayan hatada hiç tekrar denemez', async () => {
	let attempts = 0;

	await assert.rejects(() => with_network_retry(async () => {
		attempts++;
		throw new Error('geçici olmayan hata');
	}, { max_retries: 3, delay_ms: 1 }));

	assert.equal(attempts, 1);
});

test('with_network_retry max_retries aşılınca son hatayı fırlatır', async () => {
	let attempts = 0;

	await assert.rejects(() => with_network_retry(async () => {
		attempts++;
		throw Object.assign(new Error('sürekli kopuyor'), { code: 'ECONNRESET' });
	}, { max_retries: 2, delay_ms: 1 }));

	assert.equal(attempts, 3); // ilk deneme + 2 retry
});
