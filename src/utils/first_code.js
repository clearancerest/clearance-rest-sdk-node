// Birden fazla kanaldan (ör. e-posta OTP + SMS OTP) aynı anda beklenen bir
// kodu yarıştırır: ilk null-olmayan sonucu döner, hepsi null/rejected ile
// bitiyorsa null döner. Tek bir kanalın hata fırlatması diğerlerini
// etkilemez (o kanal null saymış gibi yutulur) — ama hiçbir kanal başarılı
// olmazsa, çağıran taraf ayırt edebilsin diye son hata `error` alanına
// eklenir.
module.exports = ( promises ) => new Promise(( resolve ) => {
	let completed = 0;
	let settled = false;
	let last_error = null;

	if(promises.length === 0) {
		resolve({ code: null, error: null });
		return;
	}

	for(const promise of promises) {
		Promise.resolve(promise)
			.then(( code ) => {
				if(code && !settled) {
					settled = true;
					resolve({ code, error: null });
				}
			})
			.catch(( error ) => {
				last_error = error;
			})
			.finally(() => {
				completed += 1;
				if(completed === promises.length && !settled) {
					settled = true;
					resolve({ code: null, error: last_error });
				}
			});
	}
});
