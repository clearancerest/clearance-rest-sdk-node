const captchas = require('./services/captchas');
const emails = require('./services/emails');
const numbers = require('./services/numbers');
const { ChallengeError, ChallengeTimeoutError } = require('./errors');

module.exports = {
	captchas,
	emails,
	numbers,
	ChallengeError,
	ChallengeTimeoutError
};
