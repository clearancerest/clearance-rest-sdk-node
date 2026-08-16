const bind = require('../client/bind');
const get_email = require('./get_email');
const get_attachment = require('./get_attachment');
const health = require('./health');
const gmail = require('./gmail');

module.exports = ( request, { base_url, admin_key } = {} ) => ({
	...bind({ get_email, get_attachment, health }, request),
	gmail: gmail(request, { base_url, admin_key }),
});
