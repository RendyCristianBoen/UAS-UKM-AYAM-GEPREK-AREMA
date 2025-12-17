const axios = require('axios');
const qs = require('querystring');

async function run() {
  const base = 'http://localhost:3000';
  try {
    // First login as admin and keep cookie
    const adminForm = qs.stringify({ username: 'admin', password: '123456' });
    const adminResp = await axios.post(`${base}/login`, adminForm, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Mozilla/5.0' },
      maxRedirects: 0,
      validateStatus: s => s >= 200 && s < 400
    });
    const cookie = adminResp.headers['set-cookie'] ? adminResp.headers['set-cookie'][0] : '';
    console.log('Admin login status:', adminResp.status, 'cookie:', !!cookie);

    // Try to login as student using the SAME cookie (simulates same-browser second tab)
    const studentForm = qs.stringify({ username: 'student1', password: '123456' });
    const studentResp = await axios.post(`${base}/login`, studentForm, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Mozilla/5.0', Cookie: cookie },
      maxRedirects: 0,
      validateStatus: s => s >= 200 && s < 400
    });
    console.log('Second login attempt status:', studentResp.status, 'Location:', studentResp.headers.location);

    // Should be redirected to admin page, not switch account
    if (studentResp.status === 302 && studentResp.headers.location === '/admin') {
      console.log('✅ Single-browser conflict prevented (redirect to current user role)');
    } else {
      console.log('❌ Unexpected behavior, check controller guard');
    }
  } catch (e) {
    console.error('Test error:', e.message);
    if (e.response) {
      console.error('Status:', e.response.status);
      console.error('Data snippet:', String(e.response.data || '').substring(0, 200));
    }
  }
}

run();
