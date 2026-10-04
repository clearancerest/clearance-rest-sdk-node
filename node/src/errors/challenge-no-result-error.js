const ChallengeError = require('./challenge-error');

// İstek başarılı oldu (süre dolmadı, sağlayıcı hata vermedi) ama yanıtta beklenen
// değer YOK:
//   - eşleşen e-posta/SMS bulundu ama `code_regex` bir kod çıkaramadı, ya da
//   - captcha yanıtında token/solution yok.
// Bu durumlarda sessizce `{ code: null }` / eksik solution dönmek yerine burada
// fırlatılır - çağıran taraf null bir değerle akışa devam edip çok sonra anlamsız
// bir hataya düşmesin diye.
module.exports = class ChallengeNoResultError extends ChallengeError {
	constructor(message = 'The challenge response has no expected value', options = {}) {
		super(message, options);
		this.name = 'ChallengeNoResultError';
	}
};
