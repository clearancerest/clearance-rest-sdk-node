const axios = require('axios');
const http = require('http');
const https = require('https');

// `keepAlive: false` bilinçli: keep-alive'lı bir Agent, boşta kalan
// soket(ler)i serbest havuzunda ref'li tutar ve Node process'inin
// event loop'unu açık bırakır (bkz. Node http.Agent'ın bilinen davranışı) —
// bu SDK tek seferlik script'lerde de (ör. bir cron job, `node test/index.js`
// gibi kısa ömürlü CLI'lar) kullanılıyor; sessizce process'i asılı bırakmak,
// bağlantı havuzlamanın kazancından daha pahalı bir sürpriz. Uzun ömürlü bir
// serviste tekrar eden çok sayıda istek atacaksanız `axios`'u kendi
// keep-alive agent'ınızla siz yapılandırabilirsiniz — bu modül yalnızca
// varsayılanı belirliyor.
module.exports = ( base_url ) => axios.create({
	baseURL: base_url,
	httpAgent: new http.Agent({ keepAlive: false }),
	httpsAgent: new https.Agent({ keepAlive: false }),
	// Ortamdaki HTTP_PROXY/HTTPS_PROXY sqaft'ın kendi altyapısına sızmasın.
	proxy: false,
	maxContentLength: Infinity,
	maxBodyLength: Infinity,
	// Hata gövdesini (400/403/409/429/502/...) axios'un fırlatmasına değil
	// request.js'in okumasına bırakıyoruz — servisler hatalarını çoğunlukla
	// yapılandırılmış bir JSON gövdesiyle anlatıyor.
	validateStatus: () => true,
});
