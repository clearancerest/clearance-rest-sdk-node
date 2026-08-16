// `create_client()`'a hiç config verilmezse kullanılan varsayılanlar —
// üç asıl servisin production base URL'leri. `hcaptcha` (bağımsız NoneCap
// mikroservisi) burada YOK: o servis dahili bir adreste yaşıyor ve genel bir
// public URL'i yok, bu yüzden kullanmak isteyenin kendi `base_url`'ini
// açıkça vermesi gerekiyor — verilmezse `sdk.hcaptcha` hiç oluşturulmaz.
module.exports = {
	captchas: { base_url: 'https://captchas.challenges.sqaft.com' },
	emails: { base_url: 'https://emails.challenges.sqaft.com' },
	numbers: { base_url: 'https://numbers.challenges.sqaft.com' },
};
