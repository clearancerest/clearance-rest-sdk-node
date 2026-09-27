const captchas = require('./services/captchas');
const emails = require('./services/emails');
const numbers = require('./services/numbers');
const { flush } = require('./client');
const { resolveOutcome, stampRequestId } = require('./outcome');
const { with_labels } = require('@sqaft/reverse-client');
const errors = require('./errors');

module.exports = {
	captchas,
	emails,
	numbers,
	// Elde kalan inspector monitoring event'lerini gönderir. Uzun ömürlü process'ler
	// kapanışta çağırabilir; INSPECTOR_URL yoksa no-op.
	flush,
	// resolve-outcome mimarisi: bir yanıtı deklaratif kurallarla sınıflandırıp tipli
	// hata fırlatır / değer döndürür (bkz. src/outcome.js). Çağıran taraf kendi domain
	// kurallarını da bununla yazabilir.
	resolveOutcome,
	stampRequestId,
	// Bir çağrı ağacına key-value label enjekte eder — o ağaç içindeki tüm SDK
	// istekleri (captchas/emails/numbers) yaydıkları event'lere bu label'ları merge
	// eder (bkz. README "Labels"). `@sqaft/reverse-client`'tan olduğu gibi geçilir;
	// aynı bağlam motorun kendi client'larıyla da paylaşılır. Örn:
	//   with_labels({ account_id, mission_code }, () => captchas.resolve({ ... }))
	with_labels,
	// Hata hiyerarşisi (hepsi ChallengeError'dan türer):
	...errors,
};
