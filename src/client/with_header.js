// Verilen `request` fonksiyonunu, her çağrıya sabit bir header ekleyen bir
// varyantına sarar (ör. numbers servisinin X-Project-Key'i). `value` boşsa
// header hiç eklenmez — çağıran taraf yine de kendi `headers`'ını geçerek
// header'ı isteğe özel override edebilir.
module.exports = ( request, header_name, value ) => ( options = {} ) => request({
	...options,
	headers: {
		...(value ? { [header_name]: value } : {}),
		...options.headers,
	},
});
