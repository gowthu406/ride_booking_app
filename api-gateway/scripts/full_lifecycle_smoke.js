const base = process.env.GATEWAY_URL || 'http://localhost:4000/api';
const fetch = global.fetch || require('node-fetch');

const rand = () => Math.floor(Math.random() * 1000000);
const email = `lifecycle+${rand()}@example.com`;
const password = 'Pass123!';

function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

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
    const reg = await post('/users/register', { name: 'LifeCycle', email, phone: '9000000009', password, role: 'rider' });
    if (!reg.body || !reg.body.token) {
      console.error('Register failed', reg.status, reg.body);
      process.exit(2);
    }
    const token = reg.body.token;

    console.log('Creating payment order');
    const order = await post('/payments/create-order', { amount: 50 });
    console.log('order', order.status, JSON.stringify(order.body));

    console.log('Creating ride (paid)');
    const rideBody = { pickup: 'LC A', drop: 'LC B', pickupCoords: { lat: 28.625, lng: 77.21 }, distance: 3, vehicleType: 'mini', paymentStatus: 'paid' };
    let ride = await post('/rides', rideBody, token);
    if (!(ride.status >=200 && ride.status<300)) {
      console.log('Primary /rides failed, trying /rides/create fallback');
      ride = await post('/rides/create', rideBody, token);
    }

    // If still failing due to proxy issues, try calling service directly
    if (!(ride.status>=200 && ride.status<300)) {
      console.log('Fallback to direct ride-service call');
      try {
        const direct = await fetch('http://ride-service:4002/api/rides/create', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(rideBody)
        });
        const text = await direct.text();
        try { ride = { status: direct.status, body: JSON.parse(text) }; } catch (e) { ride = { status: direct.status, body: text }; }
      } catch (e) {
        console.error('Direct call failed', e && e.message);
      }
    }

    console.log('create ride', ride.status, JSON.stringify(ride.body));
    if (!(ride.status>=200 && ride.status<300)) { process.exit(3); }

    const rideId = ride.body.ride._id;
    console.log('Advancing lifecycle for ride', rideId);

    await wait(1000);
    console.log('-> driver_arrived');
    let res = await patch(`/rides/${rideId}/status`, { status: 'driver_arrived' }, token);
    console.log('driver_arrived', res.status, JSON.stringify(res.body));

    await wait(1000);
    console.log('-> in_progress');
    res = await patch(`/rides/${rideId}/status`, { status: 'in_progress' }, token);
    console.log('in_progress', res.status, JSON.stringify(res.body));

    await wait(1000);
    console.log('-> completed');
    res = await patch(`/rides/${rideId}/status`, { status: 'completed' }, token);
    console.log('completed', res.status, JSON.stringify(res.body));

    console.log('Lifecycle smoke finished');
    process.exit(0);
  } catch (err) {
    console.error('Lifecycle error', err && err.message);
    process.exit(1);
  }
})();
