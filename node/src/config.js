// Servis host'ları. Prod'da sabit; yerel geliştirmede (Worker'ı `wrangler dev` ile
// çalıştırıp SDK'yı ona yönlendirmek için) env ile override edilebilir.
module.exports = {
	captchasUrl: process.env.CLEARANCE_REST_CAPTCHAS_URL || 'https://api.clearance.rest/captchas',
	emailsUrl: process.env.CLEARANCE_REST_EMAILS_URL || 'https://api.clearance.rest/emails',
	numbersUrl: process.env.CLEARANCE_REST_NUMBERS_URL || 'https://api.clearance.rest/numbers'
};
