// Quick test: hit the voice command endpoint
const http = require('http');

const data = JSON.stringify({ text: 'show summary' });

const req = http.request(
  {
    hostname: 'localhost',
    port: 5000,
    path: '/voice/command',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length,
    },
  },
  (res) => {
    let body = '';
    res.on('data', (chunk) => (body += chunk));
    res.on('end', () => {
      console.log('Status:', res.statusCode);
      console.log('Response:', JSON.stringify(JSON.parse(body), null, 2));
    });
  }
);

req.on('error', (e) => console.error('Error:', e.message));
req.write(data);
req.end();
