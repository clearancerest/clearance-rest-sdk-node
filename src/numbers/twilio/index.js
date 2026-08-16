const bind = require('../../client/bind');
const countries = require('./countries');
const availables = require('./availables');
const rent = require('./rent');

// Bu üç uç X-Project-Key ister (bkz. numbers servisinin API.md'si § Proje
// İzolasyonu) — `project_request` zaten o header'ı taşıyan `request`
// varyantıdır (bkz. ../index.js).
module.exports = ( project_request ) => bind({ countries, availables, rent }, project_request);
