import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Calendar, MapPin, Navigation, Zap, Edit2, LogOut, Phone } from 'lucide-react';
import { Button, Card, InputField, Modal } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import rideService from '../services/rideService';
import authService from '../services/authService';

const Profile = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, setUser } = useAuth();
  const [history, setHistory] = useState([]);
  const [scheduledRides, setScheduledRides] = useState([]);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '' });

  const userId = user?._id || user?.id;

  const activeRide = useMemo(() => {
    const raw = localStorage.getItem('active_ride');
    return raw ? JSON.parse(raw) : null;
  }, []);

  useEffect(() => {
    const fetchProfileRideData = async () => {
      if (!isAuthenticated) return;

      try {
        const [historyResponse, scheduledResponse] = await Promise.all([
          rideService.getRideHistory(userId),
          rideService.getScheduledRides(userId)
        ]);

        setHistory(historyResponse.data?.rides || []);
        setScheduledRides(scheduledResponse.data?.rides || []);
      } catch {
        // Keep profile usable even if this optional analytics fetch fails.
      }
    };

    fetchProfileRideData();
  }, [isAuthenticated, userId]);

  useEffect(() => {
    if (!user) return;
    setEditForm({
      name: user.name || '',
      email: user.email || '',
      phone: user.phone || ''
    });
  }, [user]);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const handleEditInputChange = (event) => {
    const { name } = event.target;
    const value = name === 'phone' ? event.target.value.replace(/\D/g, '').slice(0, 10) : event.target.value;
    setEditForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProfileUpdate = async () => {
    const trimmedName = editForm.name.trim();
    const trimmedEmail = editForm.email.trim();
    const normalizedPhone = editForm.phone.replace(/\D/g, '').slice(0, 10);

    if (!trimmedName) {
      toast.error('Name is required');
      return;
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      toast.error('Please provide a valid email');
      return;
    }

    if (!/^\d{10}$/.test(normalizedPhone)) {
      toast.error('Phone number must be exactly 10 digits');
      return;
    }

    setEditLoading(true);
    try {
      const response = await authService.updateUserProfile({
        name: trimmedName,
        email: trimmedEmail,
        phone: normalizedPhone
      });

      const updatedUser = response.data?.user;
      if (updatedUser) {
        setUser(updatedUser);
      }

      toast.success('Profile updated successfully');
      setIsEditOpen(false);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Unable to update profile');
    } finally {
      setEditLoading(false);
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-slate-50 to-gray-100">
        <Card className="text-center py-12 max-w-sm">
          <User className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Not Logged In</h2>
          <p className="text-slate-600 mb-6">Sign in to view your profile</p>
          <Button onClick={() => navigate('/login')} className="w-full">
            Sign In
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Profile Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-2">My Profile</h1>
            <p className="text-slate-600">Manage your account and ride information</p>
          </div>

          {/* User Info Card */}
          <Card className="mb-8">
            <div className="grid grid-cols-[auto,1fr] gap-6 items-start">
              <motion.div
                className="w-24 h-24 rounded-xl bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center"
                whileHover={{ scale: 1.05 }}
              >
                <span className="text-4xl font-bold text-white">
                  {user.name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                </span>
              </motion.div>

              <div>
                <h2 className="text-2xl font-bold text-slate-900">{user.name || 'Rider'}</h2>
                <p className="text-slate-600 text-sm mb-4">{user.email}</p>
                <div className="flex gap-3">
                  <Button variant="secondary" size="sm" className="flex gap-2" onClick={() => setIsEditOpen(true)}>
                    <Edit2 size={16} />
                    Edit Profile
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleLogout} className="text-red-600 hover:bg-red-50 flex gap-2">
                    <LogOut size={16} />
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          {/* User Details Grid */}
          <Card className="mb-8">
            <h3 className="font-bold text-lg text-slate-900 mb-6">Account Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div whileHover={{ scale: 1.02 }} className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Mail className="text-green-500" size={20} />
                  <p className="text-xs text-slate-600 font-medium">Email</p>
                </div>
                <p className="font-semibold text-slate-900">{user.email}</p>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <User className="text-blue-500" size={20} />
                  <p className="text-xs text-slate-600 font-medium">Account Type</p>
                </div>
                <p className="font-semibold text-slate-900 capitalize">{user.role || 'Rider'}</p>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Phone className="text-emerald-500" size={20} />
                  <p className="text-xs text-slate-600 font-medium">Phone</p>
                </div>
                <p className="font-semibold text-slate-900">{user.phone || 'Not provided'}</p>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Calendar className="text-purple-500" size={20} />
                  <p className="text-xs text-slate-600 font-medium">Member Since</p>
                </div>
                <p className="font-semibold text-slate-900">2026</p>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-3 mb-2">
                  <Zap className="text-yellow-500" size={20} />
                  <p className="text-xs text-slate-600 font-medium">Total Rides</p>
                </div>
                <p className="font-semibold text-slate-900">1</p>
              </motion.div>
            </div>
          </Card>

          {/* Latest Ride Section */}
          {activeRide ? (
            <Card className="mb-8">
              <h3 className="font-bold text-lg text-slate-900 mb-6">Latest Ride</h3>
              <div className="space-y-4">
                <motion.div className="flex gap-3 p-4 bg-slate-50 rounded-lg" whileHover={{ scale: 1.02 }}>
                  <MapPin className="text-green-500 flex-shrink-0 mt-0.5" size={20} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-600 font-medium mb-0.5">Pickup</p>
                    <p className="text-sm font-semibold text-slate-900 truncate">{activeRide.pickup}</p>
                  </div>
                </motion.div>

                <motion.div className="flex gap-3 p-4 bg-slate-50 rounded-lg" whileHover={{ scale: 1.02 }}>
                  <Navigation className="text-blue-500 flex-shrink-0 mt-0.5" size={20} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-600 font-medium mb-0.5">Drop</p>
                    <p className="text-sm font-semibold text-slate-900 truncate">{activeRide.drop}</p>
                  </div>
                </motion.div>

                <motion.div className="flex gap-3 p-4 bg-slate-50 rounded-lg" whileHover={{ scale: 1.02 }}>
                  <Zap className="text-orange-500 flex-shrink-0 mt-0.5" size={20} />
                  <div className="flex-1">
                    <p className="text-xs text-slate-600 font-medium mb-0.5">Distance & State</p>
                    <p className="text-sm font-semibold text-slate-900">{activeRide.distance || 0} km • {activeRide.status || 'Requested'}</p>
                  </div>
                </motion.div>
              </div>
            </Card>
          ) : (
            <Card className="mb-8 bg-blue-50 border-2 border-blue-200">
              <div className="text-center py-8">
                <MapPin className="w-12 h-12 text-blue-400 mx-auto mb-3" />
                <h3 className="font-bold text-slate-900 mb-2">No Rides Yet</h3>
                <p className="text-slate-600 text-sm mb-4">Start your first ride to see it here</p>
                <Button onClick={() => navigate('/book-ride')} className="mx-auto">
                  Book a Ride
                </Button>
              </div>
            </Card>
          )}

          {/* Scheduled Rides */}
          {scheduledRides.length > 0 && (
            <Card className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg text-slate-900">Scheduled Rides</h3>
                <Button variant="secondary" size="sm" onClick={() => navigate('/ride-history')}>
                  View History
                </Button>
              </div>
              <div className="space-y-3">
                {scheduledRides.slice(0, 3).map((ride) => (
                  <div key={ride._id} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-sm font-semibold text-slate-900 truncate">{ride.pickup} to {ride.drop}</p>
                    <p className="text-xs text-slate-600 mt-1">
                      {ride.scheduledAt ? new Date(ride.scheduledAt).toLocaleString() : 'Scheduled'}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Stats Section */}
          <div className="grid grid-cols-3 gap-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-lg p-4 text-center shadow-smart border border-slate-100"
            >
              <p className="text-2xl font-bold text-green-600">4.8★</p>
              <p className="text-xs text-slate-600 mt-1">Rating</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-lg p-4 text-center shadow-smart border border-slate-100"
            >
              <p className="text-2xl font-bold text-blue-600">{history.length}</p>
              <p className="text-xs text-slate-600 mt-1">Total Rides</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-lg p-4 text-center shadow-smart border border-slate-100"
            >
              <p className="text-2xl font-bold text-purple-600">{scheduledRides.length}</p>
              <p className="text-xs text-slate-600 mt-1">Scheduled</p>
            </motion.div>
          </div>
        </motion.div>
      </div>

      <Modal
        isOpen={isEditOpen}
        title="Edit Profile"
        onClose={() => setIsEditOpen(false)}
        footer={[
          <Button key="cancel" variant="secondary" onClick={() => setIsEditOpen(false)} disabled={editLoading}>
            Cancel
          </Button>,
          <Button key="save" onClick={handleProfileUpdate} isLoading={editLoading}>
            Save Changes
          </Button>
        ]}
      >
        <div className="space-y-4">
          <InputField
            name="name"
            label="Full Name"
            value={editForm.name}
            onChange={handleEditInputChange}
            placeholder="Enter your full name"
          />
          <InputField
            name="email"
            label="Email Address"
            type="email"
            value={editForm.email}
            onChange={handleEditInputChange}
            placeholder="you@example.com"
          />
          <InputField
            name="phone"
            label="Phone Number"
            type="tel"
            value={editForm.phone}
            onChange={handleEditInputChange}
            placeholder="10-digit number"
          />
        </div>
      </Modal>
    </div>
  );
};

export default Profile;
