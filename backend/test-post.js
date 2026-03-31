// Quick test — run: node test-post.js
const http = require('http');

const data = JSON.stringify({
  name: 'Cement',
  category: 'Construction',
  quantity: 100,
  unit: 'bags',
  min_stock: 20,
});

const req = http.request(
  {
    hostname: 'localhost',
    port: 5000,
    path: '/materials',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data),
    },
  },
  (res) => {
    let body = '';
    res.on('data', (chunk) => (body += chunk));
    res.on('end', () => {
      console.log('Status:', res.statusCode);
      console.log('Response:', body);
    });
  }
);

req.on('error', (err) => console.error('Error:', err.message));
req.write(data);
req.end();
