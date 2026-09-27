const ChallengeError = require('./challenge-error');

// Sunucu ya da istemci deadline'ı doldu ve beklenen şey (captcha çözümü / e-posta /
// SMS) hiç gelmedi. `waitedMs` fiilen beklenen süre, `jobId` varsa servisin iş kimliği.
module.exports = class ChallengeTimeoutError extends ChallengeError {
	constructor(message = 'Challenge isteği zaman aşımına uğradı', options = {}) {
		super(message, { ...options, status: options.status ?? 200 });
		this.name = 'ChallengeTimeoutError';
		this.waitedMs = options.waitedMs ?? null;
		this.jobId = options.jobId ?? null;
	}
};
