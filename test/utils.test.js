const test = require('node:test');
const assert = require('node:assert/strict');
const { normalize_cookies, build_e164_number, escape_regex, first_code } = require('../src/utils');

test('normalize_cookies: map -> header string, string -> olduğu gibi, boş -> null', () => {
	assert.equal(normalize_cookies({ a: '1', b: '2' }), 'a=1; b=2');
	assert.equal(normalize_cookies('a=1; b=2'), 'a=1; b=2');
	assert.equal(normalize_cookies(null), null);
	assert.equal(normalize_cookies(undefined), null);
});

test('build_e164_number: dial_code + local_number birleşir, eksikse null', () => {
	assert.equal(build_e164_number({ dial_code: '90', local_number: '5321112233' }), '+905321112233');
	assert.equal(build_e164_number({ dial_code: '+90', local_number: '532 111 22 33' }), '+905321112233');
	assert.equal(build_e164_number('+14155550100'), '+14155550100');
	assert.equal(build_e164_number('14155550100'), null);
	assert.equal(build_e164_number({ dial_code: '90' }), null);
	assert.equal(build_e164_number(null), null);
});

test('escape_regex: regex özel karakterlerini kaçışlar', () => {
	assert.equal(escape_regex('a.b+c'), 'a\\.b\\+c');
	assert.equal(new RegExp(escape_regex('1+1=2?')).test('1+1=2?'), true);
});

test('first_code: ilk null-olmayan sonucu döner', async () => {
	const { code } = await first_code([
		new Promise(( resolve ) => setTimeout(() => resolve(null), 5)),
		new Promise(( resolve ) => setTimeout(() => resolve('123456'), 15)),
	]);

	assert.equal(code, '123456');
});

test('first_code: hepsi null/rejected olursa null + son hata döner', async () => {
	const { code, error } = await first_code([
		Promise.resolve(null),
		Promise.reject(new Error('kanal çöktü')),
	]);

	assert.equal(code, null);
	assert.equal(error.message, 'kanal çöktü');
});

test('first_code: boş liste null döner', async () => {
	const { code } = await first_code([]);
	assert.equal(code, null);
});
