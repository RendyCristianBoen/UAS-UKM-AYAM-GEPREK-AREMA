const axios = require('axios');
const qs = require('querystring');

async function run() {
  const base = 'http://localhost:3000';
  try {
    // Login customer A (student1)
    const aForm = qs.stringify({ username: 'student1', password: '123456' });
    const aResp = await axios.post(`${base}/login`, aForm, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Mozilla/5.0' },
      maxRedirects: 0,
      validateStatus: s => s >= 200 && s < 400
    });
    const aCookie = aResp.headers['set-cookie'] ? aResp.headers['set-cookie'][0] : '';
    console.log('A login status:', aResp.status, 'cookie:', !!aCookie);

    // Login customer B (rendy123)
    const bForm = qs.stringify({ username: 'rendy123', password: '123456' });
    const bResp = await axios.post(`${base}/login`, bForm, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'Mozilla/5.0' },
      maxRedirects: 0,
      validateStatus: s => s >= 200 && s < 400
    });
    const bCookie = bResp.headers['set-cookie'] ? bResp.headers['set-cookie'][0] : '';
    console.log('B login status:', bResp.status, 'cookie:', !!bCookie);

    console.log('Cookie equality:', aCookie === bCookie ? 'SAME (BAD)' : 'DIFFERENT (OK)');

    // Verify customer order page shows correct user names
    const aOrder = await axios.get(`${base}/customer/order`, { headers: { Cookie: aCookie } });
    const bOrder = await axios.get(`${base}/customer/order`, { headers: { Cookie: bCookie } });
    const aContainsA = String(aOrder.data || '').includes('student1') || String(aOrder.data || '').includes('Mahasiswa');
    const bContainsB = String(bOrder.data || '').includes('rendy123') || String(bOrder.data || '').includes('rendy');
    console.log('A page contains A user:', aContainsA);
    console.log('B page contains B user:', bContainsB);
  } catch (e) {
    console.error('Test error:', e.message);
    if (e.response) {
      console.error('Status:', e.response.status);
      console.error('Data snippet:', String(e.response.data || '').substring(0, 200));
    }
  }
}

run();
