// GET /gmail/oauth/result — panelin backend'i, /gmail/oauth/callback'in
// ürettiği tek kullanımlık `token`'ı burada sunucu-sunucu teyit eder.
module.exports = async ( request, { token, admin_key } = {} ) => {
	if(!token) throw new Error('token zorunludur');

	return request({
		method: 'GET',
		path: '/gmail/oauth/result',
		params: { token },
		headers: admin_key ? { 'X-Admin-Key': admin_key } : {},
	});
};
