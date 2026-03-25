import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Phone, Navigation, RefreshCw, Zap, Car, Star } from 'lucide-react';
import { Button, Card, Badge, Modal } from '../components/UI';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import rideService from '../services/rideService';
import socketService from '../services/socketService';
import LiveRideMap from '../components/LiveRideMap';
import { useAuth } from '../context/AuthContext';

const normalizeStatus = (status) => {
  if (status === 'assigned') return 'driver_assigned';
  if (status === 'arrived') return 'driver_arrived';
  return status;
};

const RideStatus = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const statuses = ['scheduled', 'requested', 'driver_assigned', 'driver_arrived', 'in_progress', 'completed'];
  const statusLabels = {
    scheduled: 'Scheduled',
    requested: 'Requested',
    driver_assigned: 'Driver Assigned',
    driver_arrived: 'Driver Arrived',
    in_progress: 'In Progress',
    completed: 'Completed',
  };
  const statusColors = {
    scheduled: 'bg-indigo-500',
    requested: 'bg-blue-500',
    driver_assigned: 'bg-yellow-500',
    driver_arrived: 'bg-purple-500',
    in_progress: 'bg-orange-500',
    completed: 'bg-green-500',
  };

  const [ride, setRide] = useState(() => {
    const raw = localStorage.getItem('active_ride');
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    return { ...parsed, status: normalizeStatus(parsed.status) };
  });
  const [loading, setLoading] = useState(false);
  const [ratingOpen, setRatingOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [ratingComment, setRatingComment] = useState('');
  const [ratingLoading, setRatingLoading] = useState(false);

  useEffect(() => {
    if (!ride?._id) return;

    const unsubscribe = socketService.onRideStatus((payload) => {
      if (payload?.rideId === ride._id || payload?._id === ride._id) {
        setRide((prev) => {
          const updated = {
            ...prev,
            ...payload,
            status: normalizeStatus(payload.status || prev.status)
          };
          localStorage.setItem('active_ride', JSON.stringify(updated));
          return updated;
        });
      }
    });

    return unsubscribe;
  }, [ride?._id]);

  useEffect(() => {
    if (ride?.status === 'completed' && !ride?.rating) {
      setRatingOpen(true);
    }
  }, [ride?.status, ride?.rating]);

  const refreshRide = async () => {
    if (!ride?._id) return;
    setLoading(true);
    try {
      const response = await rideService.getRideStatus(ride._id);
      const data = response.data?.ride || response.data;
      const normalizedData = { ...data, status: normalizeStatus(data.status) };
      setRide(normalizedData);
      localStorage.setItem('active_ride', JSON.stringify(normalizedData));
      toast.success('Ride status updated');
    } catch (err) {
      if (err?.response?.status === 504) {
        toast.error('Ride service is temporarily unavailable. Please try again.');
      } else {
        toast.error(err?.response?.data?.message || 'Unable to refresh ride status');
      }
    } finally {
      setLoading(false);
    }
  };

  const moveToNextStatus = async () => {
    if (!ride?._id) return;

    if (!isAuthenticated) {
      toast.error('Please login to update ride status');
      navigate('/login');
      return;
    }

    const currentIdx = statuses.indexOf(ride.status);
    if (currentIdx >= statuses.length - 1) return;

    const nextStatus = statuses[currentIdx + 1];
    setLoading(true);
    try {
      const response = await rideService.updateRideStatus(ride._id, nextStatus);
      const data = response.data?.ride || response.data;
      const normalizedData = { ...data, status: normalizeStatus(data.status) };
      setRide(normalizedData);
      localStorage.setItem('active_ride', JSON.stringify(normalizedData));
      toast.success(`Status: ${statusLabels[nextStatus]}`);
    } catch (err) {
      const backendMessage = err?.response?.data?.message;
      if (err?.response?.status === 401) {
        toast.error(backendMessage || 'Session expired. Please login again');
        navigate('/login');
      } else if (err?.response?.status === 504) {
        toast.error('Ride service is temporarily unavailable. Please try again.');
      } else {
        toast.error(backendMessage || 'Unable to update status');
      }
    } finally {
      setLoading(false);
    }
  };

  const submitRating = async () => {
    if (!ride?._id) return;

    setRatingLoading(true);
    try {
      const response = await rideService.rateRide(ride._id, {
        rating,
        comment: ratingComment
      });

      const updatedRide = response.data?.ride || response.data;
      const normalizedRide = { ...updatedRide, status: normalizeStatus(updatedRide.status) };
      setRide(normalizedRide);
      localStorage.setItem('active_ride', JSON.stringify(normalizedRide));
      setRatingOpen(false);
      toast.success('Thanks for rating your ride!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to submit rating');
    } finally {
      setRatingLoading(false);
    }
  };

  if (!ride) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="text-center py-12 max-w-sm">
          <MapPin className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">No Active Ride</h2>
          <p className="text-slate-600">Book a ride to see live tracking</p>
        </Card>
      </div>
    );
  }

  const currentStatusIdx = Math.max(0, statuses.indexOf(ride.status));
  const progress = ((currentStatusIdx + 1) / statuses.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="mb-8 flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 mb-2">Your Ride</h1>
              <p className="text-slate-600">Live tracking enabled</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={refreshRide}
              disabled={loading}
              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-50 transition-all"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </motion.button>
          </div>

          {/* Progress Tracker */}
          <Card className="mb-8">
            <div className="mb-6">
              <div className="flex justify-between items-center mb-3">
                {statuses.map((status, idx) => {
                  const isActive = idx <= currentStatusIdx;
                  return (
                    <motion.div
                      key={status}
                      className="flex flex-col items-center flex-1"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.1 }}
                    >
                      <motion.div
                        className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold mb-2 transition-all ${
                          isActive ? statusColors[status] : 'bg-slate-200'
                        }`}
                        animate={idx === currentStatusIdx ? { scale: 1.2 } : { scale: 1 }}
                      >
                        {idx + 1}
                      </motion.div>
                      <span className={`text-xs font-medium text-center max-w-20 ${isActive ? 'text-slate-900' : 'text-slate-500'}`}>
                        {statusLabels[status]}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
              <div className="w-full bg-slate-200 rounded-full h-1">
                <motion.div
                  className={`h-1 rounded-full ${statusColors[ride.status]}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8 }}
                />
              </div>
            </div>

            <Badge variant={ride.status === 'completed' ? 'success' : 'info'}>
              {statusLabels[ride.status] || ride.status}
            </Badge>
          </Card>

          {/* Ride Details */}
          <Card className="mb-8">
            <h3 className="font-bold text-lg mb-4 text-slate-900">Ride Details</h3>
            <div className="space-y-4">
              <motion.div className="flex gap-3 p-3 bg-slate-50 rounded-lg" whileHover={{ scale: 1.02 }}>
                <MapPin className="text-green-500 flex-shrink-0 mt-0.5" size={20} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-600 font-medium mb-0.5">Pickup</p>
                  <p className="text-sm font-semibold text-slate-900 truncate">{ride.pickup}</p>
                </div>
              </motion.div>

              <motion.div className="flex gap-3 p-3 bg-slate-50 rounded-lg" whileHover={{ scale: 1.02 }}>
                <Navigation className="text-blue-500 flex-shrink-0 mt-0.5" size={20} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-600 font-medium mb-0.5">Drop</p>
                  <p className="text-sm font-semibold text-slate-900 truncate">{ride.drop}</p>
                </div>
              </motion.div>

              <motion.div className="flex gap-3 p-3 bg-slate-50 rounded-lg" whileHover={{ scale: 1.02 }}>
                <Zap className="text-orange-500 flex-shrink-0 mt-0.5" size={20} />
                <div className="flex-1">
                  <p className="text-xs text-slate-600 font-medium mb-0.5">Distance</p>
                  <p className="text-sm font-semibold text-slate-900">{ride.distance || 0} km</p>
                </div>
              </motion.div>
            </div>
          </Card>

          {/* Driver Info - shows when assigned */}
          <AnimatePresence>
            {currentStatusIdx >= 2 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="mb-8"
              >
                <Card>
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="font-bold text-lg text-slate-900">Driver Assigned</h3>
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-green-400 to-green-600 flex items-center justify-center text-white">
                      <Car size={24} />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <p className="font-semibold text-slate-900">{ride.driverName || 'Driver assigned'}</p>
                    {ride.etaMinutes !== null && ride.etaMinutes !== undefined && (
                      <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                        <p className="text-sm font-semibold text-green-700">ETA: {ride.etaMinutes} min</p>
                      </div>
                    )}
                    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                      <Phone size={20} className="text-slate-400" />
                      <span className="font-mono font-medium">{ride.driverPhone || 'Not available yet'}</span>
                      {ride.driverPhone ? (
                        <a
                          href={`tel:${ride.driverPhone}`}
                          className="ml-auto px-3 py-1.5 rounded-md bg-green-600 text-white text-xs font-semibold hover:bg-green-700 transition-colors"
                        >
                          Call
                        </a>
                      ) : null}
                    </div>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          <LiveRideMap
            pickupCoords={ride.pickupCoords}
            dropCoords={ride.dropCoords}
            driverLocation={ride.driverLocation}
          />

          {ride.rating ? (
            <Card className="mb-8">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-600">Your Rating</p>
                  <p className="text-xl font-bold text-amber-500 flex items-center gap-2">
                    <Star size={18} fill="currentColor" /> {ride.rating}/5
                  </p>
                </div>
                <Button type="button" variant="secondary" onClick={() => setRatingOpen(true)}>
                  Edit Rating
                </Button>
              </div>
            </Card>
          ) : null}

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={moveToNextStatus}
              isLoading={loading}
              disabled={loading || currentStatusIdx >= statuses.length - 1}
              className="w-full"
            >
              {currentStatusIdx >= statuses.length - 1 ? 'Ride Completed ✓' : 'Move to Next Status'}
            </Button>

            {ride.status === 'completed' && !ride.rating ? (
              <Button type="button" variant="secondary" className="w-full" onClick={() => setRatingOpen(true)}>
                Rate This Ride
              </Button>
            ) : null}
          </div>

          <Modal
            isOpen={ratingOpen}
            title="Rate Your Ride"
            onClose={() => setRatingOpen(false)}
            footer={[
              <Button key="cancel" type="button" variant="secondary" onClick={() => setRatingOpen(false)}>
                Later
              </Button>,
              <Button key="submit" type="button" onClick={submitRating} isLoading={ratingLoading}>
                Submit Rating
              </Button>
            ]}
          >
            <div className="space-y-4">
              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">How was your trip?</p>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      className="p-1"
                    >
                      <Star
                        size={26}
                        className={value <= rating ? 'text-amber-500' : 'text-slate-300'}
                        fill={value <= rating ? 'currentColor' : 'none'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">Comment (optional)</p>
                <textarea
                  value={ratingComment}
                  onChange={(event) => setRatingComment(event.target.value)}
                  rows={3}
                  className="input-field resize-none"
                  placeholder="Share quick feedback"
                />
              </div>
            </div>
          </Modal>
        </motion.div>
      </div>
    </div>
  );
};

export default RideStatus;
