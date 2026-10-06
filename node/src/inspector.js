// `INSPECTOR_URL` set edilmişse tekil servislerin (`captchas`, `emails`, `numbers`, `webhooks`)
// istek event'leri (request, response, body, error, settled) inspector sunucusuna
// (`@sqaft/inspector-api`) `@sqaft/inspector-sdk` ile gönderilir. Batch'leme, devre kesici ve ana akışı
// asla etkilememe orada yaşar.
//
// Ortam değişkeni olmayan çalışma zamanlarında (Cloudflare Workers, tarayıcı) bu modül etkisizdir;
// oralarda `createClient({ observer: create_inspector(...) })` kullanılır.
const { create_inspector } = require('@sqaft/inspector-sdk');

const env = typeof process !== 'undefined' && process.env ? process.env : {};

let inspector;

function getObserver() {
	const serverUrl = env.INSPECTOR_URL;
	if (!serverUrl) return undefined;
	if (inspector) return inspector;
	try {
		const maxBodyBytes = Number(env.INSPECTOR_MAX_BODY_BYTES);
		inspector = create_inspector({
			server_url: serverUrl,
			server_key: env.INSPECTOR_KEY,
			service: 'clearance-rest-sdk',
			labels: { env: env.NODE_ENV || 'dev' },
			...(maxBodyBytes > 0 ? { max_body_bytes: maxBodyBytes } : {}),
		});
	} catch (err) {
		console.error('[clearance-rest-sdk] inspector could not be set up:', err.message);
		return undefined;
	}
	return inspector;
}

// Elde kalan event'leri gönderir. Uzun ömürlü process'ler kapanışta çağırabilir; INSPECTOR_URL yoksa no-op.
async function flush() {
	try {
		await inspector?.flush();
	} catch {
		// yok say
	}
}

module.exports = { getObserver, flush };
