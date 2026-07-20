const axios = require('axios');
const io = require('socket.io-client');

(async () => {
  try {
    const base = process.argv[2] || process.env.BASE || 'http://localhost:5000';

    const socket = io(base, { transports: ['websocket'] });
    socket.on('connect', () => console.log('socket connected', socket.id));
    socket.on('attendance:marked', (d) => console.log('attendance:marked', JSON.stringify(d)));
    socket.on('dashboard.update', (d) => console.log('dashboard.update', JSON.stringify(d)));
    socket.on('connect_error', (e) => console.error('socket connect_error', e.message));

    // login
    console.log('logging in...');
    const loginRes = await axios.post(`${base}/api/auth/login`, { email: 'admin@example.com', password: 'admin123' });
    const token = loginRes.data.token;
    console.log('got token');

    // mark attendance
    console.log('marking attendance...');
    const markRes = await axios.post(
      `${base}/api/attendance/mark`,
      { userId: 'admin@example.com', type: 'checkIn' },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    console.log('mark response:', markRes.data);

    // wait for events
    await new Promise((r) => setTimeout(r, 8000));
    socket.disconnect();
    console.log('test finished');
    process.exit(0);
  } catch (err) {
    console.error('test error:', err.response?.data || err.message);
    process.exit(1);
  }
})();
