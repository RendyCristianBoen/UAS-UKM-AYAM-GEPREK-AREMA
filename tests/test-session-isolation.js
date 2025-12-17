const axios = require('axios');
const qs = require('querystring');

async function run() {
  const base = 'http://localhost:3000';
  try {
    const adminForm = qs.stringify({ username: 'admin', password: '123456' });
    const adminResp = await axios.post(`${base}/login`, adminForm, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Mozilla/5.0' },
      maxRedirects: 0,
      validateStatus: s => s >= 200 && s < 400
    });
    const adminCookie = adminResp.headers['set-cookie'] ? adminResp.headers['set-cookie'][0] : '';
    console.log('Admin login status:', adminResp.status, 'cookie:', !!adminCookie);

    const studentForm = qs.stringify({ username: 'student1', password: '123456' });
    const studentResp = await axios.post(`${base}/login`, studentForm, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Mozilla/5.0' },
      maxRedirects: 0,
      validateStatus: s => s >= 200 && s < 400
    });
    const studentCookie = studentResp.headers['set-cookie'] ? studentResp.headers['set-cookie'][0] : '';
    console.log('Student login status:', studentResp.status, 'cookie:', !!studentCookie);

    console.log('Cookie equality:', adminCookie === studentCookie ? 'SAME (BAD)' : 'DIFFERENT (OK)');

    const adminPage = await axios.get(`${base}/admin`, { headers: { Cookie: adminCookie } });
    console.log('Admin page:', adminPage.status, 'len:', String(adminPage.data || '').length);

    const orderPage = await axios.get(`${base}/customer/order`, { headers: { Cookie: studentCookie }, maxRedirects: 0, validateStatus: s => s >= 200 && s < 400 });
    console.log('Student order page:', orderPage.status);

    const adminToCustomer = await axios.get(`${base}/customer/order`, { headers: { Cookie: adminCookie }, maxRedirects: 0, validateStatus: s => s >= 200 && s < 400 });
    console.log('Admin cookie to customer order:', adminToCustomer.status);
  } catch (e) {
    console.error('Test error:', e.message);
    if (e.response) {
      console.error('Status:', e.response.status);
      console.error('Data snippet:', String(e.response.data || '').substring(0, 200));
    }
  }
}

run();
