// Node girişinin label bağlamı (`with_labels`): çağrı ağacındaki tüm SDK istekleri, yaydıkları
// event'lere bu label'ları ekler. `@sqaft/reverse-client` kuruluysa onun `./labels` alt-path'indeki
// AYNI AsyncLocalStorage kullanılır (impit yüklenmez); böylece tüketicinin kendi reverse-client
// istemcisiyle kurduğu `with_labels` bağlamı SDK isteklerine de yansır. Kurulu değilse (ya da eski bir
// sürümde alt-path yoksa) yerel bir bağlam kullanılır.
const { AsyncLocalStorage } = require('node:async_hooks');

function localLabels() {
	const storage = new AsyncLocalStorage();
	return {
		with_labels: (labels, fn) => storage.run({ ...(storage.getStore() ?? {}), ...labels }, fn),
		current_labels: () => storage.getStore() ?? {},
	};
}

let labels;
try {
	labels = require('@sqaft/reverse-client/labels');
} catch {
	labels = localLabels();
}

module.exports = labels;
