import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation, Zap, Bike, Car, TrendingUp, Truck, Calendar, Clock, Map } from 'lucide-react';
import { Button, Card, InputField } from '../components/UI';
import GoogleMap from '../components/GoogleMap';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

// Vehicle configurations with pricing
const VEHICLES = [
  {
    id: 'bike',
    name: 'Bike',
    icon: Bike,
    pricePerKm: 8,
    baseFare: 30,
    description: 'Budget-friendly'
  },
  {
    id: 'mini',
    name: 'Mini',
    icon: Car,
    pricePerKm: 15,
    baseFare: 50,
    description: 'Compact vehicle'
  },
  {
    id: 'sedan',
    name: 'Sedan',
    icon: TrendingUp,
    pricePerKm: 18,
    baseFare: 60,
    description: 'Comfort ride'
  },
  {
    id: 'suv',
    name: 'SUV',
    icon: Truck,
    pricePerKm: 25,
    baseFare: 80,
    description: 'Premium comfort'
  }
];

const BookRide = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [form, setForm] = useState({
    pickup: '',
    drop: '',
    pickupCoords: null,
    dropCoords: null,
    distance: 8,
    vehicleType: 'mini',
    bookingType: 'now', // 'now' or 'scheduled'
    scheduledDate: '',
    scheduledTime: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showMap, setShowMap] = useState(false); // Toggle between form and map

  useEffect(() => {
    const raw = localStorage.getItem('rebook_ride');
    if (!raw) return;

    try {
      const rebookRide = JSON.parse(raw);
      setForm((prev) => ({
        ...prev,
        pickup: rebookRide.pickup || prev.pickup,
        drop: rebookRide.drop || prev.drop,
        distance: rebookRide.distance || prev.distance,
        vehicleType: rebookRide.vehicleType || prev.vehicleType,
        pickupCoords: rebookRide.pickupCoords || null,
        dropCoords: rebookRide.dropCoords || null
      }));
      localStorage.removeItem('rebook_ride');
    } catch {
      localStorage.removeItem('rebook_ride');
    }
  }, [location.key]);

  // Helper: Get today's date in YYYY-MM-DD format
  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  // Helper: Get minimum date (today)
  const minDate = useMemo(() => getTodayDate(), []);

  // Helper: Get current time in HH:MM format
  const getCurrentTime = () => {
    const now = new Date();
    return now.toTimeString().slice(0, 5);
  };

  // Validate if selected date/time is in the future
  const isValidScheduledDateTime = () => {
    if (form.bookingType === 'now') return true;
    
    if (!form.scheduledDate || !form.scheduledTime) return false;

    const selectedDate = new Date(form.scheduledDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if date is today
    if (selectedDate.toISOString().split('T')[0] === today.toISOString().split('T')[0]) {
      const [hours, minutes] = form.scheduledTime.split(':').map(Number);
      const selectedDateTime = new Date();
      selectedDateTime.setHours(hours, minutes, 0, 0);
      
      if (selectedDateTime <= new Date()) {
        return false; // Time is in the past
      }
    }

    return true;
  };

  const validate = () => {
    const newErrors = {};
    if (!form.pickup.trim()) newErrors.pickup = 'Pickup location required';
    if (!form.drop.trim()) newErrors.drop = 'Drop location required';
    if (form.distance < 1) newErrors.distance = 'Distance must be at least 1 km';
    
    if (form.bookingType === 'scheduled') {
      if (!form.scheduledDate) newErrors.scheduledDate = 'Date required for scheduled ride';
      if (!form.scheduledTime) newErrors.scheduledTime = 'Time required for scheduled ride';
      if (form.scheduledDate && form.scheduledTime && !isValidScheduledDateTime()) {
        newErrors.scheduledDateTime = 'Selected date and time must be in the future';
      }
    }
    
    return newErrors;
  };

  const getSelectedVehicle = () => {
    return VEHICLES.find(v => v.id === form.vehicleType) || VEHICLES[1];
  };

  const calculateFare = () => {
    const vehicle = getSelectedVehicle();
    return Math.round(form.distance * vehicle.pricePerKm + vehicle.baseFare);
  };

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => {
      const nextValue = name === 'distance' ? Number(value) : value;
      const next = { ...prev, [name]: nextValue };

      // If user edits location manually, coordinate certainty is lost.
      if (name === 'pickup') next.pickupCoords = null;
      if (name === 'drop') next.dropCoords = null;

      return next;
    });
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const setBookingType = (type) => {
    setForm((prev) => ({
      ...prev,
      bookingType: type,
      // Clear scheduled fields when switching to 'now'
      scheduledDate: type === 'now' ? '' : prev.scheduledDate,
      scheduledTime: type === 'now' ? '' : prev.scheduledTime
    }));
    // Clear errors related to scheduling
    setErrors((prev) => ({
      ...prev,
      scheduledDate: '',
      scheduledTime: '',
      scheduledDateTime: ''
    }));
  };

  const selectVehicle = (vehicleId) => {
    setForm((prev) => ({ ...prev, vehicleType: vehicleId }));
  };

  // Map handlers
  const handlePickupChange = (address) => {
    setForm((prev) => ({ ...prev, pickup: address }));
    if (errors.pickup) {
      setErrors((prev) => ({ ...prev, pickup: '' }));
    }
  };

  const handleDropChange = (address) => {
    setForm((prev) => ({ ...prev, drop: address }));
    if (errors.drop) {
      setErrors((prev) => ({ ...prev, drop: '' }));
    }
  };

  const handleDistanceChange = (dist) => {
    setForm((prev) => ({ ...prev, distance: dist }));
  };

  const handlePickupCoordsChange = (coords) => {
    setForm((prev) => ({ ...prev, pickupCoords: coords }));
  };

  const handleDropCoordsChange = (coords) => {
    setForm((prev) => ({ ...prev, dropCoords: coords }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const selectedVehicle = getSelectedVehicle();
      const fareEstimate = calculateFare();

      const pendingRidePayload = {
        pickup: form.pickup,
        drop: form.drop,
        pickupCoords: form.pickupCoords,
        dropCoords: form.dropCoords,
        distance: form.distance,
        vehicleType: form.vehicleType,
        bookingType: form.bookingType,
        ...(form.bookingType === 'scheduled' && {
          scheduledDate: form.scheduledDate,
          scheduledTime: form.scheduledTime
        }),
        userId: user?._id || user?.id || 'demo-user',
        fareEstimate,
        fareBreakdown: {
          baseFare: selectedVehicle.baseFare,
          perKmRate: selectedVehicle.pricePerKm,
          distanceFare: Math.round(form.distance * selectedVehicle.pricePerKm),
          surgeMultiplier: 1
        }
      };

      localStorage.setItem('pending_ride', JSON.stringify(pendingRidePayload));
      localStorage.removeItem('active_ride');

      toast.success('Ride details confirmed. Proceed to payment.');
      setTimeout(() => navigate('/payment'), 300);
    } catch {
      toast.error('Unable to proceed to payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-12">
      <div className="max-w-lg mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Book Your Ride</h1>
            <p className="text-slate-600">Enter your destination to start searching for drivers</p>
          </div>

          <Card className="space-y-6">
            <form onSubmit={onSubmit} className="space-y-5">
              {/* Location Input Toggle */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-3">
                  How would you like to enter your location?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <motion.button
                    type="button"
                    onClick={() => setShowMap(false)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 flex items-center justify-center gap-2 ${
                      !showMap
                        ? 'border-slate-600 bg-slate-100 shadow-lg'
                        : 'border-slate-200 bg-white hover:border-slate-400 hover:shadow-md'
                    }`}
                  >
                    <MapPin
                      size={20}
                      className={!showMap ? 'text-slate-700' : 'text-slate-600'}
                    />
                    <div className="text-left">
                      <p className="text-sm font-semibold text-slate-900">Type Address</p>
                      <p className="text-xs text-slate-600">Manual input</p>
                    </div>
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={() => setShowMap(true)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 flex items-center justify-center gap-2 ${
                      showMap
                        ? 'border-green-500 bg-green-50 shadow-lg'
                        : 'border-slate-200 bg-white hover:border-green-300 hover:shadow-md'
                    }`}
                  >
                    <Map
                      size={20}
                      className={showMap ? 'text-green-600' : 'text-slate-600'}
                    />
                    <div className="text-left">
                      <p className="text-sm font-semibold text-slate-900">Use Map</p>
                      <p className="text-xs text-slate-600">Click on map</p>
                    </div>
                  </motion.button>
                </div>
              </div>

              {/* Conditional: Map or Form Inputs */}
              <AnimatePresence mode="wait">
                {showMap ? (
                  <motion.div
                    key="map"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <GoogleMap
                      pickup={form.pickup}
                      drop={form.drop}
                      distance={form.distance}
                      onPickupChange={handlePickupChange}
                      onDropChange={handleDropChange}
                      onDistanceChange={handleDistanceChange}
                      onPickupCoordsChange={handlePickupCoordsChange}
                      onDropCoordsChange={handleDropCoordsChange}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key="form"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    {/* Pickup Location */}
                    <motion.div whileHover={{ scale: 1.02 }} whileFocus={{ scale: 1.02 }}>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Pickup Location</label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input
                          name="pickup"
                          placeholder="Enter pickup address"
                          value={form.pickup}
                          onChange={onChange}
                          className="input-field pl-10"
                        />
                      </div>
                      {errors.pickup && <p className="text-xs text-red-500 font-medium mt-1">{errors.pickup}</p>}
                    </motion.div>

                    {/* Drop Location */}
                    <motion.div whileHover={{ scale: 1.02 }} whileFocus={{ scale: 1.02 }}>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Drop Location</label>
                      <div className="relative">
                        <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                        <input
                          name="drop"
                          placeholder="Enter drop address"
                          value={form.drop}
                          onChange={onChange}
                          className="input-field pl-10"
                        />
                      </div>
                      {errors.drop && <p className="text-xs text-red-500 font-medium mt-1">{errors.drop}</p>}
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Distance */}
              <motion.div whileHover={{ scale: 1.02 }} whileFocus={{ scale: 1.02 }}>
                <InputField
                  name="distance"
                  label="Distance (km)"
                  type="number"
                  min="1"
                  step="0.5"
                  value={form.distance}
                  onChange={onChange}
                  error={errors.distance}
                />
              </motion.div>

              {/* Booking Type Toggle */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-3">
                  When do you want to ride?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <motion.button
                    type="button"
                    onClick={() => setBookingType('now')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 flex items-center justify-center gap-2 ${
                      form.bookingType === 'now'
                        ? 'border-blue-500 bg-blue-50 shadow-lg'
                        : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-md'
                    }`}
                  >
                    <Zap
                      size={20}
                      className={form.bookingType === 'now' ? 'text-blue-600' : 'text-slate-600'}
                    />
                    <div className="text-left">
                      <p className="text-sm font-semibold text-slate-900">Book Now</p>
                      <p className="text-xs text-slate-600">Immediate ride</p>
                    </div>
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={() => setBookingType('scheduled')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                    className={`p-4 rounded-lg border-2 transition-all duration-200 flex items-center justify-center gap-2 ${
                      form.bookingType === 'scheduled'
                        ? 'border-purple-500 bg-purple-50 shadow-lg'
                        : 'border-slate-200 bg-white hover:border-purple-300 hover:shadow-md'
                    }`}
                  >
                    <Calendar
                      size={20}
                      className={form.bookingType === 'scheduled' ? 'text-purple-600' : 'text-slate-600'}
                    />
                    <div className="text-left">
                      <p className="text-sm font-semibold text-slate-900">Schedule Ride</p>
                      <p className="text-xs text-slate-600">Later time</p>
                    </div>
                  </motion.button>
                </div>
              </div>

              {/* Scheduled Ride Date/Time Inputs */}
              <AnimatePresence>
                {form.bookingType === 'scheduled' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-4"
                  >
                    {/* Date Picker */}
                    <motion.div whileHover={{ scale: 1.02 }} whileFocus={{ scale: 1.02 }}>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-3 text-slate-400" size={20} />
                        <label className="block text-sm font-medium text-slate-900 mb-1">
                          Select Date
                        </label>
                        <input
                          type="date"
                          name="scheduledDate"
                          min={minDate}
                          value={form.scheduledDate}
                          onChange={onChange}
                          className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                            errors.scheduledDate
                              ? 'border-red-300 focus:ring-red-200 bg-red-50'
                              : 'border-slate-300 focus:ring-blue-200 bg-white'
                          }`}
                        />
                        {errors.scheduledDate && (
                          <p className="mt-1 text-sm text-red-600">{errors.scheduledDate}</p>
                        )}
                      </div>
                    </motion.div>

                    {/* Time Picker */}
                    <motion.div whileHover={{ scale: 1.02 }} whileFocus={{ scale: 1.02 }}>
                      <div className="relative">
                        <Clock className="absolute left-3 top-3 text-slate-400" size={20} />
                        <label className="block text-sm font-medium text-slate-900 mb-1">
                          Select Time
                        </label>
                        <input
                          type="time"
                          name="scheduledTime"
                          value={form.scheduledTime}
                          onChange={onChange}
                          className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                            errors.scheduledTime
                              ? 'border-red-300 focus:ring-red-200 bg-red-50'
                              : 'border-slate-300 focus:ring-blue-200 bg-white'
                          }`}
                        />
                        {errors.scheduledTime && (
                          <p className="mt-1 text-sm text-red-600">{errors.scheduledTime}</p>
                        )}
                      </div>
                    </motion.div>

                    {/* Scheduled Date/Time Summary */}
                    {form.scheduledDate && form.scheduledTime && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 bg-purple-50 border border-purple-200 rounded-lg"
                      >
                        <p className="text-sm text-slate-700">
                          <span className="font-semibold">Scheduled for:</span> {new Date(form.scheduledDate).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })} at {form.scheduledTime}
                        </p>
                      </motion.div>
                    )}

                    {errors.scheduledDateTime && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="p-3 bg-red-50 border border-red-200 rounded-lg"
                      >
                        <p className="text-sm text-red-600">{errors.scheduledDateTime}</p>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-3">
                  Choose Your Ride
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {VEHICLES.map((vehicle, idx) => {
                    const IconComponent = vehicle.icon;
                    const isSelected = form.vehicleType === vehicle.id;
                    return (
                      <motion.button
                        key={vehicle.id}
                        type="button"
                        onClick={() => selectVehicle(vehicle.id)}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.98 }}
                        className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                          isSelected
                            ? 'border-green-500 bg-green-50 shadow-lg'
                            : 'border-slate-200 bg-white hover:border-green-300 hover:shadow-md'
                        }`}
                      >
                        <IconComponent
                          size={28}
                          className={`mx-auto mb-2 ${
                            isSelected ? 'text-green-600' : 'text-slate-600'
                          }`}
                        />
                        <p className="font-semibold text-sm text-slate-900">{vehicle.name}</p>
                        <p className="text-xs text-slate-600 mb-2">{vehicle.description}</p>
                        <p className={`text-sm font-bold ${isSelected ? 'text-green-600' : 'text-slate-700'}`}>
                          ₹{vehicle.pricePerKm}/km
                        </p>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Fare Estimate */}
              <motion.div
                className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-slate-600">Estimated Fare</p>
                  <p className="text-xs bg-green-600 text-white px-2 py-1 rounded-full">
                    {getSelectedVehicle().name}
                  </p>
                </div>
                <p className="text-3xl font-bold text-green-600">
                  ₹{calculateFare()}
                </p>
                <p className="text-xs text-slate-500 mt-2">
                  {form.distance} km × ₹{getSelectedVehicle().pricePerKm} + ₹{getSelectedVehicle().baseFare} base
                </p>
              </motion.div>

              {/* Submit Button */}
              <Button
                type="submit"
                isLoading={loading}
                disabled={loading}
                className="w-full flex gap-2"
              >
                <Zap size={20} />
                {loading ? 'Confirming...' : 'Confirm Ride & Continue to Payment'}
              </Button>
            </form>
          </Card>

          {/* Info Cards */}
          <motion.div
            className="mt-8 grid grid-cols-2 gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="text-center">
              <p className="text-2xl font-bold text-green-600">2-5 min</p>
              <p className="text-xs text-slate-600 mt-1">Avg. Driver Time</p>
            </Card>
            <Card className="text-center">
              <p className="text-2xl font-bold text-blue-600">₹50</p>
              <p className="text-xs text-slate-600 mt-1">Base Fare</p>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default BookRide;
