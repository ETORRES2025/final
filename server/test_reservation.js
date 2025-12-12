const http = require('http');

const data = JSON.stringify({
  date: '2025-12-25',
  time: '20:00',
  guests: 2,
  name: 'Test User',
  email: 'test@example.com',
  phone: '123456789',
  occasion: 'Birthday',
  tableName: 'Mesa 1',
  zone: 'terraza',
  consumption: 'cena'
});

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/reservations',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  console.log(`StatusCode: ${res.statusCode}`);
  res.on('data', (d) => {
    process.stdout.write(d);
  });
});

req.on('error', (error) => {
  console.error(error);
});

req.write(data);
req.end();
