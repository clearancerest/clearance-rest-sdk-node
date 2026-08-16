const oauth_start_url = require('./oauth_start_url');
const oauth_result = require('./oauth_result');
const accounts = require('./accounts');
const disconnect_account = require('./disconnect_account');

// `/gmail/oauth/start` ve `/gmail/oauth/callback` dışındaki tüm `/gmail/*`
// uçları X-Admin-Key ister (bkz. emails servisinin API.md'si). `admin_key`
// istemci kurulurken bir kez verilir (`emails.admin_key`); her fonksiyon
// isterse `{ admin_key }` ile çağrı bazında override edebilir.
module.exports = ( request, { base_url, admin_key } = {} ) => ({
	oauth_start_url: oauth_start_url(base_url),
	oauth_result: ( params = {} ) => oauth_result(request, { admin_key, ...params }),
	accounts: ( params = {} ) => accounts(request, { admin_key, ...params }),
	disconnect_account: ( params = {} ) => disconnect_account(request, { admin_key, ...params }),
});
