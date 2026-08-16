// GET /providers/mobile/download_apk — auth yok; SIM Bridge Android app'inin
// son sürümünü indiren doğrudan bağlanılabilir bir URL üretir (kurulum
// akışı zaten kendi tarayıcısından açtırıyor, bir HTTP çağrısı olarak
// sarmalamaya gerek yok).
module.exports = ( base_url ) => () => new URL('/providers/mobile/download_apk', base_url).toString();
