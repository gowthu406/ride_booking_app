(async ()=>{
  try {
    const res = await fetch('http://localhost:4000/api/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'GatewayTest', email: 'gatewaytest+3@example.com', password: 'password123', phone: '1234567890' })
    });
    console.log('status', res.status);
    const text = await res.text();
    console.log(text);
  } catch (e) {
    console.error('error', e && e.message);
  }
})();
