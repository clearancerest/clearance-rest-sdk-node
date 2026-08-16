// sqaft-challenges-captchas-hcaptcha'ya (patchright ile gerçek Chromium
// süren NoneCap mikroservisi) doğrudan bağlanır — `sdk.captchas.solve_hcaptcha`
// bu servisi `sqaft-challenges-captchas`'ın `nonecap-browser` provider'ı
// üzerinden dolaylı çağırır ve her zaman `harness: true` kullanır; burada
// `harness: false` (varsayılan) ile hedef sayfaya gerçekten gidip sitekey'i
// sayfanın kendi widget'ından okuyan davranışa da erişebilirsiniz.
module.exports = async ( request, { url, harness = false, sitekey, api_key, proxy, timeout_ms = 180000 } = {} ) => {
	if(!url) throw new Error('url zorunludur');
	if(harness && !sitekey) throw new Error('harness:true iken sitekey zorunludur');

	return request({
		method: 'POST',
		path: '/resolve',
		body: { url, harness, sitekey, apiKey: api_key, proxy },
		timeout_ms,
	});
};
