const locationState = new Map();

exports.updateLocation = async ({ rideId, lat, lng }) => {
  locationState.set(rideId, { lat, lng, updatedAt: new Date().toISOString() });
  return locationState.get(rideId);
};

exports.getLocationByRide = async (rideId) => locationState.get(rideId) || null;
