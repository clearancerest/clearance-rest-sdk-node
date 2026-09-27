// X-Project-Key — üç clearance.rest servisinin ortak proje anahtarı. Set
// edilmemişse header hiç eklenmez (Worker tarafında CLEARANCE_REST_REQUIRE_AUTH=0
// ile geçici olarak gevşetilebilir; normalde zorunlu). Tüketici tarafında
// .env / .env.production'da tanımlı — bkz. o projenin ilgili servisleri.
module.exports = () => process.env.CLEARANCE_REST_PROJECT_KEY || null;
