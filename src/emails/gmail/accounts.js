module.exports = async ( request, { admin_key } = {} ) => request({
	method: 'GET',
	path: '/gmail/accounts',
	headers: admin_key ? { 'X-Admin-Key': admin_key } : {},
});
