const locationService = require('../services/locationService');

exports.updateLocation = async (req, res) => {
  const result = await locationService.updateLocation(req.body);
  res.json({ success: true, result });
};

exports.getLocationByRide = async (req, res) => {
  const result = await locationService.getLocationByRide(req.params.rideId);
  res.json({ success: true, result });
};
