// X-Project-Key — üç challenges servisinin ortak proje anahtarı. Set edilmemişse
// header hiç eklenmez (Worker tarafında CHALLENGES_REQUIRE_AUTH=0 ile geçici olarak
// gevşetilebilir; normalde zorunlu). visa-slots tarafında .env / .env.production'da
// tanımlı — bkz. visa-slots-{functions,runner,scheduler,vfs}.
module.exports = () => process.env.CHALLENGES_PROJECT_KEY || null;
