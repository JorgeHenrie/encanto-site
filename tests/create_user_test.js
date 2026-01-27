const http = require('http');
const data = JSON.stringify({ nome: 'Test User', email: 'testuser@example.local', senha: 'Test1234' });
const opts = {
  hostname: 'localhost',
  port: 3000,
  path: '/usuarios',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};
const req = http.request(opts, res => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('STATUS', res.statusCode);
    try { console.log('BODY', JSON.parse(body)); } catch(e) { console.log('BODY', body); }
  });
});
req.on('error', err => console.error('ERR', err));
req.write(data);
req.end();
