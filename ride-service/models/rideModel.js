const mongoose = require('mongoose');

const rideSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    pickup: { type: String, required: true },
    drop: { type: String, required: true },
    pickupCoords: {
      lat: { type: Number },
      lng: { type: Number }
    },
    dropCoords: {
      lat: { type: Number },
      lng: { type: Number }
    },
    vehicleType: { type: String, default: 'mini' },
    bookingType: { type: String, enum: ['now', 'scheduled'], default: 'now' },
    scheduledAt: { type: Date, default: null },
    distance: { type: Number, default: 0 },
    fare: { type: Number, default: 0 },
    fareBreakdown: {
      baseFare: { type: Number, default: 0 },
      perKmRate: { type: Number, default: 0 },
      distanceFare: { type: Number, default: 0 },
      surgeMultiplier: { type: Number, default: 1 }
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending'
    },
    paymentMethod: {
      type: String,
      enum: ['upi', 'card', 'cash'],
      default: 'upi'
    },
    paymentId: { type: String, default: null },
    status: {
      type: String,
      enum: ['scheduled', 'requested', 'driver_assigned', 'driver_arrived', 'in_progress', 'completed', 'cancelled'],
      default: 'requested'
    },
    driverId: { type: String },
    driverName: { type: String },
    driverPhone: { type: String },
    driverLocation: {
      lat: { type: Number },
      lng: { type: Number }
    },
    driverDistanceKm: { type: Number, default: null },
    etaMinutes: { type: Number, default: null },
    assignedAt: { type: Date, default: null },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    rating: { type: Number, min: 1, max: 5, default: null },
    ratingComment: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ride', rideSchema);
