const http = require('http');

// Testler için minimal bir HTTP stub sunucusu: her istek gövdesi toplanıp
// kayıtlı `handler(req, res, body)`'ye iletilir. `handler` her testte
// `set_handler` ile değiştirilebilir.
module.exports = () => {
	let handler = null;

	const server = http.createServer(( req, res ) => {
		let body = '';
		req.on('data', ( chunk ) => { body += chunk; });
		req.on('end', () => {
			if(!handler) {
				res.writeHead(500);
				res.end();
				return;
			}

			handler(req, res, body);
		});
	});

	return {
		set_handler: ( fn ) => { handler = fn; },
		listen: () => new Promise(( resolve ) => {
			server.listen(0, '127.0.0.1', () => resolve(`http://127.0.0.1:${server.address().port}`));
		}),
		close: () => new Promise(( resolve ) => server.close(resolve)),
	};
};
