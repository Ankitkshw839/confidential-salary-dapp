const http = require('http');
http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', details: { 'faucet-wallet': 'ok' } }));
}).listen(9999, () => console.log('Mock faucet running on port 9999'));
