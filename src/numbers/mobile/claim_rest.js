// POST /providers/mobile/claim/rest — X-Project-Key ile bir numarayı bu
// panele eklemek için tek kullanımlık bir token/QR üretir; 30 saniye
// içinde tüketilmezse geçersizleşir. Panelin normal kullanımı için
// `mobile.claim.socket_url()` (otomatik yenilenen WebSocket karşılığı)
// tercih edilmelidir — bkz. dosya başındaki not.
module.exports = async ( project_request, { label, preview } = {} ) => project_request({
	method: 'POST',
	path: '/providers/mobile/claim/rest',
	params: preview ? { preview } : undefined,
	body: { label },
});
