const create_http = require('./http');
const create_request = require('./request');

// Bir servis adı + base_url'den, o servise karşı çalışan bağımsız bir
// `request(options)` fonksiyonu üretir (kendi axios instance'ı, kendi hata
// mesajlarında servis adı).
module.exports = ( service, base_url ) => create_request(create_http(base_url), service);
