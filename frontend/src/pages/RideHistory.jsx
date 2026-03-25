import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarClock, Clock, Navigation, RotateCcw, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button, Card, Badge } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import rideService from '../services/rideService';

const statusVariant = {
  completed: 'success',
  in_progress: 'warning',
  driver_arrived: 'info',
  driver_assigned: 'info',
  arrived: 'info',
  assigned: 'info',
  requested: 'info',
  scheduled: 'info',
  cancelled: 'danger'
};

const statusLabel = {
  driver_assigned: 'Driver Assigned',
  driver_arrived: 'Driver Arrived',
  in_progress: 'In Progress',
  requested: 'Requested',
  scheduled: 'Scheduled',
  completed: 'Completed',
  cancelled: 'Cancelled'
};

const formatDateTime = (value) => {
  if (!value) return 'N/A';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString();
};

const RideHistory = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);
  const [rides, setRides] = useState([]);

  const userId = useMemo(() => user?._id || user?.id, [user]);

  useEffect(() => {
    const loadHistory = async () => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const response = await rideService.getRideHistory(userId);
        setRides(response.data?.rides || []);
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Unable to load ride history');
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, [isAuthenticated, userId]);

  const handleRebook = (ride) => {
    localStorage.setItem(
      'rebook_ride',
      JSON.stringify({
        pickup: ride.pickup,
        drop: ride.drop,
        distance: ride.distance,
        vehicleType: ride.vehicleType || 'mini',
        pickupCoords: ride.pickupCoords || null,
        dropCoords: ride.dropCoords || null
      })
    );
    toast.success('Ride details copied. Complete booking to confirm.');
    navigate('/book-ride');
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-10">
        <div className="max-w-3xl mx-auto">
          <Card className="text-center py-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Sign in required</h2>
            <p className="text-slate-600 mb-5">Please login to see your ride history.</p>
            <Button onClick={() => navigate('/login')}>Go to Login</Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Ride History</h1>
          <p className="text-slate-600">Past and scheduled rides in one place.</p>
        </div>

        {loading ? (
          <Card className="py-12 text-center text-slate-600">Loading your rides...</Card>
        ) : rides.length === 0 ? (
          <Card className="py-12 text-center">
            <CalendarClock className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">No rides found</h3>
            <p className="text-slate-600 mb-5">Book your first trip to build your history.</p>
            <Button onClick={() => navigate('/book-ride')}>Book a Ride</Button>
          </Card>
        ) : (
          rides.map((ride, index) => (
            <motion.div
              key={ride._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
            >
              <Card className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <Badge variant={statusVariant[ride.status] || 'info'}>{statusLabel[ride.status] || ride.status}</Badge>
                  <p className="text-xs text-slate-500">{formatDateTime(ride.createdAt)}</p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-sm text-slate-700">
                    <Navigation size={16} className="mt-0.5 text-green-600" />
                    <span>{ride.pickup}</span>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-slate-700">
                    <Navigation size={16} className="mt-0.5 text-blue-600" />
                    <span>{ride.drop}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 rounded-lg bg-slate-50">
                    <p className="text-slate-500">Fare</p>
                    <p className="font-semibold text-slate-900">INR {ride.fare || 0}</p>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50">
                    <p className="text-slate-500">Distance</p>
                    <p className="font-semibold text-slate-900">{ride.distance || 0} km</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock size={14} />
                    {ride.bookingType === 'scheduled'
                      ? `Scheduled: ${formatDateTime(ride.scheduledAt)}`
                      : 'Booked instantly'}
                  </div>

                  <div className="flex items-center gap-2">
                    {ride.rating ? (
                      <div className="text-amber-500 flex items-center gap-1 text-sm">
                        <Star size={14} fill="currentColor" />
                        {ride.rating}
                      </div>
                    ) : null}
                    <Button size="sm" variant="secondary" onClick={() => handleRebook(ride)} className="flex items-center gap-2">
                      <RotateCcw size={14} />
                      Rebook
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default RideHistory;
