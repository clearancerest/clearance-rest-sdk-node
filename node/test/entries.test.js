const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const root = path.join(__dirname, '..', '..');
const src = path.join(root, 'node', 'src');

// Tüketicilerin bugün kullandığı kök export'lar: `require('@clearance-rest/sdk')`.
const LEGACY_ROOT_EXPORTS = [
	'captchas', 'emails', 'numbers', 'flush', 'resolveOutcome', 'stampRequestId', 'with_labels',
	'ChallengeError', 'ChallengeTimeoutError', 'ChallengeProviderError', 'ChallengeNoResultError', 'ChallengeRequestError',
];

test('Node girişi: mevcut kök export\'ların hepsi duruyor ve servis metodları korunuyor', () => {
	const sdk = require('../src/index.js');
	for (const name of LEGACY_ROOT_EXPORTS) assert.ok(name in sdk, `${name} yok`);
	assert.deepEqual(Object.keys(sdk.numbers).filter((k) => [
		'wait', 'rent', 'rentCheapest', 'release', 'list', 'countries', 'services', 'prices', 'availables', 'operators', 'resend', 'claimToken', 'claimSocketUrl', 'downloadApkUrl',
	].includes(k)).length, 14);
	assert.deepEqual(Object.keys(sdk.emails).filter((k) => [ 'wait', 'oauthStart', 'oauthResult', 'accounts', 'disconnect' ].includes(k)).length, 5);
	assert.deepEqual(Object.keys(sdk.captchas).sort(), [ 'resolve', 'solutionValue' ]);
	assert.equal(typeof sdk.createClient, 'function');
});

// Paket kendi adıyla `require` edilebilir (package.json "exports" self-reference); koşullar --conditions ile verilir.
function keysUnder(conditions, specifier = '@clearance-rest/sdk') {
	const args = [ ...conditions.flatMap((c) => [ '--conditions', c ]), '-p', `JSON.stringify(Object.keys(require('${specifier}')))` ];
	return JSON.parse(execFileSync(process.execPath, args, { cwd: root, encoding: 'utf8' }));
}

test('exports koşulları: workerd / worker / browser fetch girişine, varsayılan Node girişine gider', () => {
	for (const condition of [ 'workerd', 'worker', 'browser' ]) {
		const keys = keysUnder([ condition ]);
		assert.ok(keys.includes('createClient'), `${condition}: createClient yok`);
		assert.ok(!keys.includes('numbers'), `${condition}: Node singleton'ı sızdı`);
		assert.ok(!keys.includes('flush'), `${condition}: flush sızdı`);
	}
	const node = keysUnder([]);
	assert.ok(node.includes('numbers') && node.includes('flush') && node.includes('createClient'));
	assert.deepEqual(keysUnder([], '@clearance-rest/sdk/fetch').includes('numbers'), false);
	assert.ok(keysUnder([], '@clearance-rest/sdk/fetch').includes('createClient'));
});

test('exports yalnızca belgelenen yolları açar', () => {
	assert.throws(() => keysUnder([], '@clearance-rest/sdk/node/src/index.js'), /ERR_PACKAGE_PATH_NOT_EXPORTED|not exported/);
});

// Workers/tarayıcıda yüklenecek dosyalar Node'a özgü hiçbir şeye bağımlı olmamalı: ortam değişkeni,
// `node:*` / çıplak Node çekirdek modülleri, `Buffer`, `process`, ve reverse-client (impit).
test('çalışma zamanından bağımsız dosyalar Node\'a özgü API kullanmaz', () => {
	const files = [ 'fetch.js', 'outcome.js', ...walk('core'), ...walk('services'), ...walk('errors') ];
	const forbidden = [
		[ /\bprocess\./, 'process' ],
		[ /\bBuffer\b/, 'Buffer' ],
		[ /require\(\s*['"]node:/, 'node: import' ],
		[ /require\(\s*['"](fs|os|path|crypto|async_hooks|http|https|net|tls|child_process|stream|util)['"]/, 'Node çekirdek modülü' ],
		[ /@sqaft\/reverse-client/, 'reverse-client' ],
		[ /require\(\s*['"]impit['"]/, 'impit' ],
	];
	for (const file of files) {
		const code = fs.readFileSync(path.join(src, file), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
		for (const [ pattern, label ] of forbidden) assert.ok(!pattern.test(code), `${file}: ${label} kullanıyor`);
	}
});

function walk(dir) {
	return fs.readdirSync(path.join(src, dir)).filter((f) => f.endsWith('.js')).map((f) => `${dir}/${f}`);
}
