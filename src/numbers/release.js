// POST /numbers/release — provider-agnostik: `sid`'in gerçek provider'ı
// (twilio/mobile) satırdan okunur, buraya provider belirtmenize gerek yok.
// `sid`, `/numbers/list` yanıtındaki `sid`'dir (geriye uyum için Twilio'nun
// `providerSid`'i de kabul edilir).
module.exports = async ( project_request, { sid } = {} ) => {
	if(!sid) throw new Error('sid zorunludur');

	return project_request({ method: 'POST', path: '/numbers/release', body: { sid } });
};
