const captchas = require('./services/captchas');
const emails = require('./services/emails');
const numbers = require('./services/numbers');
const { flush } = require('./client');
const { resolveOutcome, stampRequestId } = require('./outcome');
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
	// Hata hiyerarşisi (hepsi ChallengeError'dan türer):
	...errors,
};
