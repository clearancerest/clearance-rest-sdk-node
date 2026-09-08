const captchas = require('./services/captchas');
const emails = require('./services/emails');
const numbers = require('./services/numbers');
const { flush } = require('./utils');
const { ChallengeError, ChallengeTimeoutError } = require('./errors');

module.exports = {
	captchas,
	emails,
	numbers,
	// Elde kalan inspector monitoring event'lerini gönderir. Uzun ömürlü process'ler
	// kapanışta çağırabilir; INSPECTOR_URL yoksa no-op.
	flush,
	ChallengeError,
	ChallengeTimeoutError
};
