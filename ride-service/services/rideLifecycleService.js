const Ride = require('../models/rideModel');
const driverAssignmentService = require('./driverAssignmentService');
const { emitRideStatus } = require('./socketEmitService');

const activeTimers = new Map();

const clearRideTimers = (rideId) => {
  const timers = activeTimers.get(String(rideId)) || [];
  timers.forEach((timer) => clearInterval(timer) || clearTimeout(timer));
  activeTimers.delete(String(rideId));
};

const trackTimer = (rideId, timerId) => {
  const key = String(rideId);
  const list = activeTimers.get(key) || [];
  list.push(timerId);
  activeTimers.set(key, list);
};

const emitRideUpdate = (ride, extra = {}) => {
  if (!ride) return;
  emitRideStatus({
    rideId: ride._id,
    status: ride.status,
    driverId: ride.driverId,
    driverName: ride.driverName,
    driverPhone: ride.driverPhone,
    driverLocation: ride.driverLocation,
    etaMinutes: ride.etaMinutes,
    ...extra
  });
};

const updateStatus = async (rideId, status, extra = {}) => {
  const ride = await Ride.findByIdAndUpdate(
    rideId,
    { status, ...extra },
    { new: true }
  );
  emitRideUpdate(ride);
  return ride;
};

const lerp = (from, to, step, total) => from + ((to - from) * step) / total;

const simulateDriverToDrop = async (ride) => {
  if (!ride?.driverId || !ride?.pickupCoords || !ride?.dropCoords) {
    const completed = await updateStatus(ride._id, 'completed', { etaMinutes: 0, completedAt: new Date() });
    await driverAssignmentService.releaseDriverForRide(completed);
    clearRideTimers(ride._id);
    return;
  }

  const totalSteps = 10;
  let step = 0;
  const interval = setInterval(async () => {
    step += 1;

    const location = {
      lat: lerp(ride.pickupCoords.lat, ride.dropCoords.lat, step, totalSteps),
      lng: lerp(ride.pickupCoords.lng, ride.dropCoords.lng, step, totalSteps)
    };

    await driverAssignmentService.updateDriverLocation(ride.driverId, location);

    const eta = Math.max(0, totalSteps - step);
    const updated = await Ride.findByIdAndUpdate(
      ride._id,
      {
        driverLocation: location,
        etaMinutes: eta
      },
      { new: true }
    );

    emitRideUpdate(updated);

    if (step >= totalSteps) {
      clearInterval(interval);
      const completedRide = await updateStatus(ride._id, 'completed', {
        etaMinutes: 0,
        completedAt: new Date(),
        driverLocation: location
      });
      await driverAssignmentService.releaseDriverForRide(completedRide);
      clearRideTimers(ride._id);
    }
  }, 2000);

  trackTimer(ride._id, interval);
};

const startRideLifecycle = async (rideId) => {
  clearRideTimers(rideId);

  const arriveTimer = setTimeout(async () => {
    const arrivedRide = await updateStatus(rideId, 'driver_arrived', { etaMinutes: 5 });

    const startTimer = setTimeout(async () => {
      const inProgressRide = await updateStatus(rideId, 'in_progress', {
        startedAt: new Date(),
        etaMinutes: 10
      });
      await simulateDriverToDrop(inProgressRide);
    }, 5000);

    trackTimer(rideId, startTimer);

    return arrivedRide;
  }, 5000);

  trackTimer(rideId, arriveTimer);
};

const triggerScheduledRides = async () => {
  const now = new Date();
  const dueRides = await Ride.find({
    status: 'scheduled',
    scheduledAt: { $lte: now }
  });

  for (const ride of dueRides) {
    const requestedRide = await Ride.findByIdAndUpdate(
      ride._id,
      { status: 'requested' },
      { new: true }
    );

    emitRideUpdate(requestedRide, { bookingType: 'scheduled' });

    const assignment = await driverAssignmentService.assignNearestDriver({
      pickupCoords: ride.pickupCoords
    });

    if (!assignment) {
      continue;
    }

    const assignedRide = await Ride.findByIdAndUpdate(
      ride._id,
      {
        status: 'driver_assigned',
        ...assignment,
        assignedAt: new Date()
      },
      { new: true }
    );

    emitRideUpdate(assignedRide, { bookingType: 'scheduled' });
    await startRideLifecycle(assignedRide._id);
  }
};

const startScheduler = () => {
  const scheduler = setInterval(triggerScheduledRides, 30000);
  return scheduler;
};

module.exports = {
  startRideLifecycle,
  triggerScheduledRides,
  startScheduler,
  clearRideTimers
};
