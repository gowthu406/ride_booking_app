const base = process.env.GATEWAY_URL || 'http://localhost:4000/api';
const fetch = global.fetch || require('node-fetch');

const rand = () => Math.floor(Math.random() * 1000000);
const email = `ui-smoke+${rand()}@example.com`;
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

async function patch(path, body, token) {
  const res = await fetch(`${base}${path}`, {
    method: 'PATCH',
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
    const reg = await post('/users/register', { name: 'UISmoke', email, phone: '1234567890', password, role: 'rider' });
    console.log('register status', reg.status);
    if (!reg.body || !reg.body.token) {
      console.error('Register did not return token, aborting');
      process.exit(2);
    }

    const token = reg.body.token;

    // Create a mock payment order (amount in rupees)
    const amount = 200; // rupees
    console.log('Creating payment order for amount', amount);
    const order = await post('/payments/create-order', { amount });
    console.log('create-order status', order.status, JSON.stringify(order.body));

    // Create ride with paymentStatus paid (frontend would do payment flow before this)
    console.log('Creating ride with paymentStatus=paid');
    const rideBody = {
      pickup: 'UI Point A',
      drop: 'UI Point B',
      pickupCoords: { lat: 28.6252, lng: 77.21 },
      distance: 10,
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
      const rideId = ride.body.ride._id || ride.body.ride?.id;
      console.log('Ride created', rideId);

      console.log('Attempting to transition ride -> driver_assigned');
      const tr = await patch(`/rides/${rideId}/status`, { status: 'driver_assigned' }, token);
      console.log('status patch', tr.status, JSON.stringify(tr.body));

      console.log('UI-driven smoke flow finished');
      process.exit(0);
    }

    console.error('Ride creation failed');
    process.exit(3);
  } catch (err) {
    console.error('UI smoke error', err && err.message);
    process.exit(1);
  }
})();
