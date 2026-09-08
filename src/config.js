// Servis host'ları. Prod'da sabit; yerel geliştirmede (Worker'ı `wrangler dev` ile
// çalıştırıp SDK'yı ona yönlendirmek için) env ile override edilebilir.
module.exports = {
	captchasUrl: process.env.CHALLENGES_CAPTCHAS_URL || 'https://captchas.challenges.sqaft.com',
	emailsUrl: process.env.CHALLENGES_EMAILS_URL || 'https://emails.challenges.sqaft.com',
	numbersUrl: process.env.CHALLENGES_NUMBERS_URL || 'https://numbers.challenges.sqaft.com'
};
