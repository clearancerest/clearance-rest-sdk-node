const ChallengeError = require('./challenge_error');

// Servisin kendisinin döndürdüğü hata (400 doğrulama, 403 yetkisiz, 409
// çakışma, 429 rate limit, 502 sağlayıcı çağrısı istisna fırlattı, ...).
// `body`, servisin ham JSON gövdesidir (`{ success:false, error }` ya da
// `{ jobId, error }`).
class ServiceError extends ChallengeError {
	constructor( service, status, body ) {
		const message = ( body && typeof body === 'object' && body.error )
			? body.error
			: `${service} servisi HTTP ${status} döndürdü`;

		super(message, { name: 'ServiceError', service, status, body });
	}
}

module.exports = ServiceError;
