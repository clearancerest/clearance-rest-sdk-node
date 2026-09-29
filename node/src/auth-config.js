// X-API-Key — üç clearance.rest servisinin ortak API anahtarı. Set edilmemişse
// header hiç eklenmez ve sunucu 401 döner. Tüketici tarafında .env /
// .env.production'da `CLEARANCE_REST_API_KEY` olarak tanımlanır.
module.exports = () => process.env.CLEARANCE_REST_API_KEY || null;
