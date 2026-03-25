const Driver = require('../models/driverModel');
const Ride = require('../models/rideModel');

const toRadians = (deg) => (deg * Math.PI) / 180;

const haversineDistanceKm = (from, to) => {
  const earthRadiusKm = 6371;
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(dLng / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
};

const normalizeCoords = (coords) => {
  if (!coords || typeof coords !== 'object') return null;
  const lat = Number(coords.lat);
  const lng = Number(coords.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
};

const getNearestAvailableDriver = async (pickupCoords) => {
  const availableDrivers = await Driver.find({ isAvailable: true });
  if (availableDrivers.length === 0) return null;

  if (!pickupCoords) {
    return { ...availableDrivers[0].toObject(), distanceFromPickupKm: null };
  }

  const ranked = availableDrivers
    .map((driver) => ({
      ...driver.toObject(),
      distanceFromPickupKm: haversineDistanceKm(pickupCoords, driver.currentLocation)
    }))
    .sort((a, b) => a.distanceFromPickupKm - b.distanceFromPickupKm);

  return ranked[0] || null;
};

const markDriverAvailability = async (driverId, available) =>
  Driver.findByIdAndUpdate(driverId, { isAvailable: available }, { new: true });

const updateDriverLocation = async (driverId, location) => {
  if (!location) return null;
  return Driver.findByIdAndUpdate(driverId, { currentLocation: location }, { new: true });
};

const assignNearestDriver = async (payload = {}) => {
  const pickupCoords = normalizeCoords(payload.pickupCoords);
  const candidate = await getNearestAvailableDriver(pickupCoords);
  if (!candidate) return null;

  await markDriverAvailability(candidate._id, false);

  return {
    driverId: candidate._id,
    driverName: candidate.name,
    driverPhone: candidate.phone,
    driverLocation: candidate.currentLocation,
    driverDistanceKm:
      candidate.distanceFromPickupKm == null
        ? null
        : Math.round(candidate.distanceFromPickupKm * 100) / 100
  };
};

const releaseDriverForRide = async (ride) => {
  if (!ride || !ride.driverId) return null;
  return markDriverAvailability(ride.driverId, true);
};

const seedDriversIfEmpty = async () => {
  const count = await Driver.countDocuments();
  if (count > 0) {
    const missingPhoneDrivers = await Driver.find({
      $or: [{ phone: { $exists: false } }, { phone: null }, { phone: '' }]
    }).sort({ createdAt: 1 });

    const fallbackPhones = ['9876543210', '9123456780', '9988776655', '9012345678'];
    await Promise.all(
      missingPhoneDrivers.map((driver, index) =>
        Driver.findByIdAndUpdate(driver._id, {
          phone: fallbackPhones[index % fallbackPhones.length]
        })
      )
    );

    return;
  }

  await Driver.insertMany([
    {
      name: 'Rohit Kumar',
      phone: '9876543210',
      currentLocation: { lat: 28.6252, lng: 77.21 },
      isAvailable: true,
      ratingAvg: 4.7,
      ratingCount: 52
    },
    {
      name: 'Aman Singh',
      phone: '9123456780',
      currentLocation: { lat: 28.6129, lng: 77.2295 },
      isAvailable: true,
      ratingAvg: 4.5,
      ratingCount: 37
    },
    {
      name: 'Priya Sharma',
      phone: '9988776655',
      currentLocation: { lat: 28.648, lng: 77.182 },
      isAvailable: true,
      ratingAvg: 4.8,
      ratingCount: 64
    },
    {
      name: 'Sandeep Verma',
      phone: '9012345678',
      currentLocation: { lat: 28.6034, lng: 77.2431 },
      isAvailable: true,
      ratingAvg: 4.4,
      ratingCount: 29
    }
  ]);
};

const reconcileDriverAvailability = async () => {
  const activeRides = await Ride.find({
    status: { $in: ['driver_assigned', 'driver_arrived', 'in_progress'] },
    driverId: { $exists: true, $ne: null }
  }).select('driverId');

  const busyDriverIds = activeRides
    .map((ride) => String(ride.driverId))
    .filter(Boolean);

  // Reset all drivers to available first, then lock only truly active ones.
  await Driver.updateMany({}, { isAvailable: true });

  if (busyDriverIds.length) {
    await Driver.updateMany(
      { _id: { $in: busyDriverIds } },
      { isAvailable: false }
    );
  }
};

module.exports = {
  assignNearestDriver,
  releaseDriverForRide,
  markDriverAvailability,
  updateDriverLocation,
  getNearestAvailableDriver,
  seedDriversIfEmpty,
  reconcileDriverAvailability,
  getDrivers: () => Driver.find().sort({ createdAt: 1 })
};
