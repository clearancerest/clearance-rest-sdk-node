// `get_email()` yanıtındaki bir `attachments[].full_url`'in son parçasını
// (`key`) alıp R2'den ham dosya içeriğini indirir. Bulunamazsa servis 404
// döner (request.js bunu ServiceError'a çevirir).
module.exports = async ( request, { key } = {} ) => {
	if(!key) throw new Error('key zorunludur');

	return request({
		method: 'GET',
		path: `/attachments/${encodeURIComponent(key)}`,
		response_type: 'arraybuffer',
	});
};
