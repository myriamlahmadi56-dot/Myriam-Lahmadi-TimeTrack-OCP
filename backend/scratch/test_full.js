const http = require('http');

function post(path, data) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify(data);
    const req = http.request({
      hostname: '127.0.0.1',
      port: 5001,
      path: path,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': body.length }
    }, (res) => {
      let d = '';
      res.on('data', (chunk) => d += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data: JSON.parse(d) }));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

function get(path, token) {
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: '127.0.0.1',
      port: 5001,
      path: path,
      method: 'GET',
      headers: { 'Authorization': `Bearer ${token}` }
    }, (res) => {
      let d = '';
      res.on('data', (chunk) => d += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(d) }); }
        catch { resolve({ status: res.statusCode, data: d }); }
      });
    });
    req.on('error', reject);
    req.end();
  });
}

async function run() {
  try {
    console.log('--- Testing Login ---');
    const loginRes = await post('/api/auth/login', { email: 'ahmed@ocp.ma', password: 'password123' });
    console.log('Login Status:', loginRes.status);
    if (loginRes.status !== 200) {
      console.log('Login Failed:', loginRes.data);
      return;
    }
    const token = loginRes.data.token;
    console.log('Login Success. Token obtained.');

    console.log('\n--- Testing Dashboard Employe ---');
    const dashRes = await get('/api/dashboard/employe', token);
    console.log('Dashboard Status:', dashRes.status);
    console.log('Dashboard Data:', JSON.stringify(dashRes.data, null, 2));

    process.exit(0);
  } catch (err) {
    console.error('Test failed:', err);
    process.exit(1);
  }
}

run();
