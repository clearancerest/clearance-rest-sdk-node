// POST /callbacks/twilio/sync — yapılandırılmış TÜM projelerin Twilio
// hesaplarını uzlaştırır (saatlik cron ile de otomatik çalışır; bu sadece
// manuel tetikleme). Auth'suzdur, X-Project-Key gerektirmez, kritik yol
// olduğu için elle çağırırken dikkatli olun (bkz. servisin API.md'si §
// Notlar).
module.exports = async ( request ) => request({ method: 'POST', path: '/callbacks/twilio/sync' });
