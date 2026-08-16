const bind = require('../client/bind');
const with_header = require('../client/with_header');
const sms_wait = require('./sms_wait');
const list = require('./list');
const release = require('./release');
const health = require('./health');
const trigger_twilio_sync = require('./trigger_twilio_sync');
const twilio = require('./twilio');
const mobile = require('./mobile');

// Twilio credential'ı ya da proje ayrımı gerektiren uçlar (countries,
// availables, rent, list, release, claim.rest) X-Project-Key ister; sms_wait,
// callbacks/twilio/sync ve mobile'ın verify_*/me_* uçları gerektirmez (bkz.
// numbers servisinin API.md'si § Proje İzolasyonu / § Numara Kimliği).
module.exports = ( request, { base_url, project_key } = {} ) => {
	const project_request = with_header(request, 'X-Project-Key', project_key);

	return {
		...bind({ sms_wait, health, trigger_twilio_sync }, request),
		...bind({ list, release }, project_request),
		twilio: twilio(project_request),
		mobile: mobile(request, project_request, { base_url, project_key }),
	};
};
