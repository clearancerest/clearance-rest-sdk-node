// Tek mantık her çalışma zamanında: `workerd` / `worker` / `browser` koşullarıyla yüklenen paket
// (axios'un tarayıcı yapısı + @inspector-rest/sdk'nın universal platformu) gerçek bir HTTP sunucusuna istek atar
// ve aynı event'leri üretir.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const { execFile } = require('node:child_process');

const root = path.join(__dirname, '..', '..');

const script = `
	const { createClient, with_labels } = require('@clearance-rest/sdk');
	(async () => {
		const events = [];
		const observer = new Proxy({}, { get: (_, prop) => (typeof prop === 'string' && prop.startsWith('on_') ? (payload) => events.push([ prop, payload ]) : undefined) });
		const client = createClient({ apiKey: 'k', urls: { numbers: process.env.TARGET + '/numbers' }, observer, labels: { app: 'rt' } });
		const out = await with_labels({ account_id: 'a1' }, async () => {
			await new Promise((r) => setTimeout(r, 5));
			return client.numbers.list();
		});
		console.log(JSON.stringify({ out, events: events.map(([ name, p ]) => ({ name, labels: p.labels, status: p.status, outcome: p.outcome })) }));
	})().catch((err) => { console.error(err); process.exit(1); });
`;

function run(condition, target) {
	return new Promise((resolve, reject) => {
		const args = condition ? [ '--conditions', condition, '-e', script ] : [ '-e', script ];
		execFile(process.execPath, args, { cwd: root, env: { ...process.env, TARGET: target } }, (err, stdout, stderr) => {
			if (err) reject(new Error(`${condition}: ${stderr}`));
			else resolve(JSON.parse(stdout));
		});
	});
}

test('createClient works with the same logic on node, workerd, worker and browser conditions', async () => {
	const server = http.createServer((req, res) => {
		res.writeHead(200, { 'content-type': 'application/json' });
		res.end(JSON.stringify({ success: true, numbers: [] }));
	});
	await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
	const target = `http://127.0.0.1:${server.address().port}`;

	try {
		for (const condition of [ undefined, 'workerd', 'worker', 'browser' ]) {
			const { out, events } = await run(condition, target);
			assert.equal(out.success, true, String(condition));
			assert.deepEqual(events.map((e) => e.name), [ 'on_request', 'on_response', 'on_body', 'on_settled' ], String(condition));
			assert.equal(events[0].labels.app, 'rt', String(condition));
			assert.equal(events[0].labels.op, 'numbers.list', String(condition));
			assert.equal(events[0].labels.account_id, 'a1', String(condition));
			assert.equal(events[1].status, 200, String(condition));
		}
	} finally {
		server.closeAllConnections?.();
		await new Promise((resolve) => server.close(resolve));
	}
});
