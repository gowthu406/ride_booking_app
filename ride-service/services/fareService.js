const vehiclePricing = {
  bike: { base: 30, perKm: 8 },
  mini: { base: 50, perKm: 15 },
  sedan: { base: 60, perKm: 18 },
  suv: { base: 80, perKm: 25 }
};

const isPeakHour = (date = new Date()) => {
  const hour = date.getHours();
  return (hour >= 8 && hour <= 11) || (hour >= 17 && hour <= 21);
};

exports.calculateFareBreakdown = ({ distance = 0, vehicleType = 'mini', when = new Date() } = {}) => {
  const pricing = vehiclePricing[vehicleType] || vehiclePricing.mini;
  const baseFare = pricing.base;
  const distanceFare = Number(distance || 0) * pricing.perKm;
  const preSurgeFare = baseFare + distanceFare;
  const surgeMultiplier = isPeakHour(when) ? 1.5 : 1;
  const totalFare = Math.round(preSurgeFare * surgeMultiplier);

  return {
    baseFare,
    perKmRate: pricing.perKm,
    distanceFare,
    preSurgeFare,
    surgeMultiplier,
    isPeakHour: surgeMultiplier > 1,
    totalFare
  };
};

exports.calculateFare = (distance, vehicleType = 'mini') =>
  exports.calculateFareBreakdown({ distance, vehicleType }).totalFare;
