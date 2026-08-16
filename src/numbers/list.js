// GET /numbers/list — provider-agnostik: bu projeye (X-Project-Key) atanmış
// TÜM numaraları döner (yalnızca kullanılabilir olanları değil — `status`
// alanına bakın, kullanılabilir olan `status === "ACTIVE"`tir). `sync: true`
// önce Twilio ile uzlaştırıp SONRA listeyi döner (yazma yan etkisi taşır).
module.exports = async ( project_request, { sync } = {} ) => project_request({
	method: 'GET',
	path: '/numbers/list',
	params: { sync },
});
