const bind = require('../client/bind');
const resolve = require('./resolve');
const solve_turnstile = require('./solve_turnstile');
const solve_cloudflare = require('./solve_cloudflare');
const solve_hcaptcha = require('./solve_hcaptcha');
const solve_image = require('./solve_image');
const health = require('./health');

module.exports = ( request ) => bind({
	resolve,
	solve_turnstile,
	solve_cloudflare,
	solve_hcaptcha,
	solve_image,
	health,
}, request);
