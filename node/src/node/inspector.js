// `INSPECTOR_URL` set edilmişse SDK isteklerinin yaşam döngüsü event'leri (request, response, body,
// error, settled) inspector sunucusuna (`POST /api/ingest`) gönderilir. Gönderim
// `@sqaft/reverse-client/monitoring` alt-path'indeki observer ile yapılır (impit yüklenmez):
// batch'ler, devre kesici ve ana akışı asla etkilememe orada yaşar. Kurulu değilse monitoring yoktur.
//
// Observer ilk istekte kurulur; `flush()` bekleyen event'leri gönderip kapatır ve bir sonraki istek
// yeniden kurar.
let observer;

function getObserver() {
	const serverUrl = process.env.INSPECTOR_URL;
	if (!serverUrl) return undefined;
	if (observer) return observer;
	try {
		const { create_monitoring_observer } = require('@sqaft/reverse-client/monitoring');
		observer = create_monitoring_observer({
			server_url: serverUrl,
			server_key: process.env.INSPECTOR_KEY,
			service: 'clearance-rest-sdk',
		});
	} catch (err) {
		console.error('[clearance-rest-sdk] inspector monitoring could not be set up:', err.message);
		return undefined;
	}
	return observer;
}

// Elde kalan event'leri gönderir. Uzun ömürlü process'ler kapanışta çağırabilir; INSPECTOR_URL yoksa no-op.
async function flush() {
	const current = observer;
	observer = undefined;
	try {
		await current?.close?.();
	} catch {
		// yok say
	}
}

const getBaseLabels = () => ({ env: process.env.NODE_ENV || 'dev' });

module.exports = { getObserver, flush, getBaseLabels };
