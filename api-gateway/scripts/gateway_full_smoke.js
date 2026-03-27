const base = process.env.GATEWAY_URL || 'http://localhost:4000/api';
const fetch = global.fetch || require('node-fetch');

const rand = () => Math.floor(Math.random() * 1000000);
const email = `gatewaytest+${rand()}@example.com`;
const password = 'Pass123!';

async function post(path, body, token) {
  const res = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify(body)
  });
  const text = await res.text();
  try { return { status: res.status, body: JSON.parse(text) }; } catch (e) { return { status: res.status, body: text }; }
}

(async () => {
  try {
    console.log('Registering user ->', email);
    const reg = await post('/users/register', { name: 'GatewayTest', email, phone: '1234567890', password, role: 'rider' });
    console.log('register status', reg.status, JSON.stringify(reg.body));
    if (!reg.body || !reg.body.token) {
      console.error('Register did not return token, aborting');
      process.exit(2);
    }

    const token = reg.body.token;

    console.log('Logging in');
    const login = await post('/users/login', { email, password });
    console.log('login status', login.status, JSON.stringify(login.body));

    console.log('Creating ride');
    const rideBody = {
      pickup: 'Point A',
      drop: 'Point B',
      dropoff: 'Point B',
      pickupCoords: { lat: 28.6252, lng: 77.21 },
      distance: 5,
      vehicleType: 'mini',
      paymentStatus: 'paid'
    };
    let ride = await post('/rides', rideBody, token);
    console.log('create ride status', ride.status, JSON.stringify(ride.body));
    if (!(ride.status >= 200 && ride.status < 300)) {
      console.log('trying /rides/create as fallback');
      ride = await post('/rides/create', rideBody, token);
      console.log('create ride (fallback) status', ride.status, JSON.stringify(ride.body));
    }

    if (ride.status >= 200 && ride.status < 300) {
      console.log('Full gateway flow succeeded');
      process.exit(0);
    }

    console.error('Ride creation failed');
    process.exit(3);
  } catch (err) {
    console.error('Smoke script error', err);
    process.exit(1);
  }
})();
