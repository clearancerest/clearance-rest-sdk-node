// Bir string'i, `match_regex`/`code_regex` gibi bir regex parametresi
// içinde literal olarak aranacak şekilde kaçışlar.
module.exports = ( text ) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
