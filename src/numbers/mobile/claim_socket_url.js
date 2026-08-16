// GET /providers/mobile/claim/socket — bu bir WebSocket endpoint'idir, SDK'nin
// transport'u axios/HTTP olduğu için burada bir WS istemcisi taşınmaz.
// Yalnızca bağlanılacak `ws(s)://` URL'ini üretir; panel bunu kendi
// WebSocket istemcisiyle (tarayıcı `WebSocket`, `ws`, ...) açar. Auth
// `?project_key=` query parametresiyledir (X-Project-Key header'ı DEĞİL —
// tarayıcı WebSocket'i custom header gönderemez, bkz. servisin API.md'si).
module.exports = ( base_url, project_key ) => ({ label } = {}) => {
	if(!project_key) throw new Error('numbers.project_key yapılandırılmamış (create_client({ numbers: { project_key } }))');

	const url = new URL('/providers/mobile/claim/socket', base_url);
	url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
	url.searchParams.set('project_key', project_key);
	if(label) url.searchParams.set('label', label);

	return url.toString();
};
