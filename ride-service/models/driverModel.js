const mongoose = require('mongoose');

const driverSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, match: /^\d{10}$/ },
    currentLocation: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true }
    },
    isAvailable: { type: Boolean, default: true },
    ratingAvg: { type: Number, default: 4.5 },
    ratingCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Driver', driverSchema);
