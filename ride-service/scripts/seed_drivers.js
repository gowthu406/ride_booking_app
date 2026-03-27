const mongoose = require('mongoose');
const Driver = require('../models/driverModel');

async function main() {
  const uri = process.env.MONGO_URI || 'mongodb://mongo:27017/ride_service';
  await mongoose.connect(uri, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to DB');

  const drivers = [
    { name: 'Driver One', phone: '9000000001', currentLocation: { lat: 28.625, lng: 77.21 }, isAvailable: true },
    { name: 'Driver Two', phone: '9000000002', currentLocation: { lat: 12.9716, lng: 77.5946 }, isAvailable: true }
  ];

  await Driver.deleteMany({});
  const created = await Driver.insertMany(drivers);
  console.log('Seeded drivers:', created.map(d=>d._id));
  process.exit(0);
}

main().catch(err => { console.error(err); process.exit(1); });
