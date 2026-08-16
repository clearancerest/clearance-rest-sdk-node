module.exports = async ( request, { email, admin_key } = {} ) => {
	if(!email) throw new Error('email zorunludur');

	return request({
		method: 'POST',
		path: '/gmail/accounts/disconnect',
		body: { email },
		headers: admin_key ? { 'X-Admin-Key': admin_key } : {},
	});
};
