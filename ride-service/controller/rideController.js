const Ride = require('../models/rideModel');
const fareService = require('../services/fareService');
const driverAssignmentService = require('../services/driverAssignmentService');
const rideLifecycleService = require('../services/rideLifecycleService');
const { emitRideStatus } = require('../services/socketEmitService');

const ALLOWED_TRANSITIONS = {
  scheduled: ['requested', 'cancelled'],
  requested: ['driver_assigned', 'cancelled'],
  driver_assigned: ['driver_arrived', 'cancelled'],
  driver_arrived: ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  completed: [],
  cancelled: []
};

const buildScheduledDate = (scheduledDate, scheduledTime) => {
  if (!scheduledDate || !scheduledTime) return null;
  return new Date(`${scheduledDate}T${scheduledTime}:00`);
};

exports.createRide = async (req, res) => {
  try {
    const requestedUserId = req.body.userId || req.user?.id;
    if (!requestedUserId) {
      return res.status(400).json({ success: false, message: 'User id is required' });
    }

    const bookingType = req.body.bookingType || 'now';
    const paymentStatus = req.body.paymentStatus;
    if (paymentStatus !== 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Payment must be completed before creating a ride'
      });
    }

    const scheduledAt = req.body.scheduledAt || buildScheduledDate(req.body.scheduledDate, req.body.scheduledTime);
    const fareBreakdown = fareService.calculateFareBreakdown({
      distance: req.body.distance || 0,
      vehicleType: req.body.vehicleType || 'mini',
      when: scheduledAt || new Date()
    });

    if (bookingType === 'scheduled') {
      const scheduledTime = new Date(scheduledAt);
      if (!scheduledAt || Number.isNaN(scheduledTime.getTime()) || scheduledTime <= new Date()) {
        return res.status(400).json({ success: false, message: 'Scheduled ride time must be in the future' });
      }

      const scheduledRide = await Ride.create({
        ...req.body,
        userId: requestedUserId,
        bookingType,
        scheduledAt: scheduledTime,
        status: 'scheduled',
        paymentStatus: 'paid',
        fare: fareBreakdown.totalFare,
        fareBreakdown
      });

      emitRideStatus({ rideId: scheduledRide._id, status: 'scheduled', scheduledAt: scheduledRide.scheduledAt });
      return res.status(201).json({ success: true, ride: scheduledRide });
    }

    const assignment = await driverAssignmentService.assignNearestDriver(req.body);

    const ridePayload = {
      ...req.body,
      userId: requestedUserId,
      bookingType: 'now',
      paymentStatus: 'paid',
      fare: fareBreakdown.totalFare,
      fareBreakdown,
      status: 'requested'
    };

    const ride = await Ride.create(ridePayload);

    emitRideStatus({
      rideId: ride._id,
      status: 'requested',
      bookingType: ride.bookingType,
      paymentStatus: ride.paymentStatus
    });

    if (assignment) {
      const assignedRide = await Ride.findByIdAndUpdate(
        ride._id,
        {
          ...assignment,
          status: 'driver_assigned',
          assignedAt: new Date(),
          etaMinutes: 6
        },
        { new: true }
      );

      emitRideStatus({
        rideId: assignedRide._id,
        status: 'driver_assigned',
        driverId: assignedRide.driverId,
        driverName: assignedRide.driverName,
        driverPhone: assignedRide.driverPhone,
        driverLocation: assignedRide.driverLocation,
        etaMinutes: assignedRide.etaMinutes
      });
      await rideLifecycleService.startRideLifecycle(ride._id);
      return res.status(201).json({ success: true, ride: assignedRide });
    }

    return res.status(201).json({ success: true, ride });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Unable to create ride' });
  }
};

exports.getRideById = async (req, res) => {
  let ride = await Ride.findById(req.params.id);

  // Self-heal older rides that reached driver_assigned without a real assignment payload.
  if (ride && ride.status === 'driver_assigned' && !ride.driverId) {
    const assignment = await driverAssignmentService.assignNearestDriver({
      pickupCoords: ride.pickupCoords
    });

    if (assignment) {
      ride = await Ride.findByIdAndUpdate(
        ride._id,
        {
          ...assignment,
          assignedAt: ride.assignedAt || new Date(),
          etaMinutes: ride.etaMinutes ?? 6
        },
        { new: true }
      );

      emitRideStatus({
        rideId: ride._id,
        status: ride.status,
        driverId: ride.driverId,
        driverName: ride.driverName,
        driverPhone: ride.driverPhone,
        driverLocation: ride.driverLocation,
        etaMinutes: ride.etaMinutes
      });
    }
  }

  res.json({ success: true, ride });
};

exports.getRideHistory = async (req, res) => {
  const userId = req.params.userId || req.user?.id;
  const rides = await Ride.find({ userId }).sort({ createdAt: -1 });
  res.json({ success: true, rides });
};

exports.getScheduledRides = async (req, res) => {
  const userId = req.params.userId || req.user?.id;
  const rides = await Ride.find({
    userId,
    bookingType: 'scheduled',
    status: { $in: ['scheduled', 'driver_assigned', 'driver_arrived', 'in_progress'] }
  }).sort({ scheduledAt: 1 });

  res.json({ success: true, rides });
};

exports.rateRide = async (req, res) => {
  const rating = Number(req.body.rating);
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
  }

  const ride = await Ride.findById(req.params.id);
  if (!ride) {
    return res.status(404).json({ success: false, message: 'Ride not found' });
  }

  if (ride.status !== 'completed') {
    return res.status(400).json({ success: false, message: 'Only completed rides can be rated' });
  }

  ride.rating = rating;
  ride.ratingComment = req.body.comment || '';
  await ride.save();

  return res.json({ success: true, ride });
};

exports.updateRideStatus = async (req, res) => {
  const nextStatus = req.body.status;
  const existingRide = await Ride.findById(req.params.id);
  if (!existingRide) {
    return res.status(404).json({ success: false, message: 'Ride not found' });
  }

  const allowed = ALLOWED_TRANSITIONS[existingRide.status] || [];
  if (!allowed.includes(nextStatus)) {
    return res.status(400).json({
      success: false,
      message: `Invalid transition from ${existingRide.status} to ${nextStatus}`
    });
  }

  const update = {
    status: nextStatus,
    ...(req.body.driverLocation ? { driverLocation: req.body.driverLocation } : {}),
    ...(req.body.etaMinutes !== undefined ? { etaMinutes: req.body.etaMinutes } : {})
  };

  if (nextStatus === 'driver_assigned' && !existingRide.driverId) {
    const assignment = await driverAssignmentService.assignNearestDriver({
      pickupCoords: existingRide.pickupCoords
    });

    if (!assignment) {
      return res.status(400).json({
        success: false,
        message: 'No drivers are currently available'
      });
    }

    Object.assign(update, {
      ...assignment,
      assignedAt: new Date(),
      etaMinutes:
        req.body.etaMinutes !== undefined
          ? req.body.etaMinutes
          : existingRide.etaMinutes ?? 6
    });
  }

  const ride = await Ride.findByIdAndUpdate(req.params.id, update, { new: true });

  if (ride && ['completed', 'cancelled'].includes(nextStatus)) {
    await driverAssignmentService.releaseDriverForRide(ride);
    rideLifecycleService.clearRideTimers(ride._id);
  }

  if (ride) {
    emitRideStatus({
      rideId: ride._id,
      status: ride.status,
      driverId: ride.driverId,
      driverName: ride.driverName,
      driverPhone: ride.driverPhone,
      driverLocation: ride.driverLocation,
      etaMinutes: ride.etaMinutes
    });
  }

  res.json({ success: true, ride });
};
