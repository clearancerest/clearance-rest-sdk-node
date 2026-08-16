// capsolver'ın AntiCloudflareTask'ı solution.cookies'i {name: value} map'i
// olarak döndürür; çoğu HTTP client'ın Cookie header'ı ise
// "name=value; name2=value2" formatında bir string bekler.
module.exports = ( cookies ) => {
	if(!cookies) return null;
	if(typeof cookies === 'string') return cookies;

	return Object.entries(cookies).map(([ name, value ]) => `${name}=${value}`).join('; ');
};
