// { solve_turnstile, health, ... } gibi bir leaf-fonksiyon haritasını alıp
// her birine `request`'i önceden bağlar; her modülün index.js'inde tekrar
// eden `(params) => fn(request, params)` satırlarını tek yere toplar.
module.exports = ( fns, request ) => Object.fromEntries(
	Object.entries(fns).map(([ name, fn ]) => [ name, ( params ) => fn(request, params) ])
);
