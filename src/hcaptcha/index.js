const bind = require('../client/bind');
const resolve = require('./resolve');
const health = require('./health');

module.exports = ( request ) => bind({ resolve, health }, request);
