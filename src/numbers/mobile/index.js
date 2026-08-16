const bind = require('../../client/bind');
const verify_start = require('./verify_start');
const verify_confirm = require('./verify_confirm');
const me_data = require('./me_data');
const me_assign = require('./me_assign');
const me_unassign = require('./me_unassign');
const me_heartbeat = require('./me_heartbeat');
const claim_rest = require('./claim_rest');
const claim_socket_url = require('./claim_socket_url');
const download_apk_url = require('./download_apk_url');

// `verify_start`/`verify_confirm` auth gerektirmez; `me.*` number_secret ile
// kendi kendini doğrular (X-Project-Key gerekmez); `claim.rest` X-Project-Key
// ister — bu yüzden `claim.rest` diğerlerinden farklı olarak `project_request`
// alır (bkz. ../index.js).
module.exports = ( request, project_request, { base_url, project_key } = {} ) => ({
	...bind({ verify_start, verify_confirm }, request),
	me: bind({ data: me_data, assign: me_assign, unassign: me_unassign, heartbeat: me_heartbeat }, request),
	claim: {
		rest: ( params ) => claim_rest(project_request, params),
		socket_url: claim_socket_url(base_url, project_key),
	},
	download_apk_url: download_apk_url(base_url),
});
