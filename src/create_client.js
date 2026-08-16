const defaults = require('./configs');
const create_service = require('./client/create_service');
const captchas = require('./captchas');
const hcaptcha = require('./hcaptcha');
const emails = require('./emails');
const numbers = require('./numbers');

const SERVICE_KEYS = [ 'captchas', 'hcaptcha', 'emails', 'numbers' ];

const merge_config = ( base, override ) => {
	const merged = { ...base, ...override };

	for(const key of SERVICE_KEYS) {
		if(base[key] || override[key]) {
			merged[key] = { ...base[key], ...override[key] };
		}
	}

	return merged;
};

// Her servis bağımsız olarak opsiyoneldir: yalnızca `base_url`'i olan
// (varsayılan ya da kullanıcı tarafından verilen) servisler `sdk` üzerinde
// bulunur. `sdk.numbers`, `sdk.captchas`, `sdk.hcaptcha`, `sdk.emails`
// birbirinden habersiz, ayrı axios instance'ları üzerinden çalışır.
module.exports = ( options = {} ) => {
	const config = merge_config(defaults, options);
	const client = {};

	if(config.captchas?.base_url) {
		client.captchas = captchas(create_service('captchas', config.captchas.base_url));
	}

	if(config.hcaptcha?.base_url) {
		client.hcaptcha = hcaptcha(create_service('hcaptcha', config.hcaptcha.base_url));
	}

	if(config.emails?.base_url) {
		client.emails = emails(create_service('emails', config.emails.base_url), {
			base_url: config.emails.base_url,
			admin_key: config.emails.admin_key,
		});
	}

	if(config.numbers?.base_url) {
		client.numbers = numbers(create_service('numbers', config.numbers.base_url), {
			base_url: config.numbers.base_url,
			project_key: config.numbers.project_key,
		});
	}

	return client;
};
