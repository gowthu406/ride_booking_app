import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { MapPin, DollarSign, Clock, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminRides = ({ isDarkMode }) => {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelModal, setCancelModal] = useState({ isOpen: false, rideId: null });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchRides();
  }, []);

  const fetchRides = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('rb_token');
      const response = await axios.get('http://localhost:4002/api/admin/rides', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        timeout: 10000,
      });
      setRides(response.data.rides);
    } catch (error) {
      console.error('Error fetching rides:', error);
      setError(error?.response?.data?.message || 'Unable to load rides');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRide = async (rideId) => {
    try {
      const token = localStorage.getItem('rb_token');
      await axios.patch(`http://localhost:4002/api/admin/rides/${rideId}/cancel`, {}, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      toast.success('Ride cancelled successfully');
      setCancelModal({ isOpen: false, rideId: null });
      fetchRides();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to cancel ride');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      requested: 'bg-gray-100 text-gray-800',
      assigned: 'bg-blue-100 text-blue-800',
      in_progress: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const paginatedRides = rides.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(rides.length / itemsPerPage);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Rides Management</h2>
        <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>Track and manage all rides</p>
      </div>

      {/* Error */}
      {error && <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">{error}</div>}

      {/* Loading */}
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          {/* Cards Grid */}
          <div className="grid grid-cols-1 gap-4 mb-6">
            {paginatedRides.map((ride) => (
              <motion.div
                key={ride._id}
                whileHover={{ y: -4 }}
                className={`rounded-lg border p-6 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className={`text-lg font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                      Ride #{ride._id?.slice(-6) || 'N/A'}
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <MapPin size={16} className="text-green-600" />
                        <span className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>
                          {ride.pickupLocation?.address || 'N/A'} → {ride.dropoffLocation?.address || 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock size={16} className="text-blue-600" />
                        <span className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>
                          {ride.createdAt ? new Date(ride.createdAt).toLocaleString() : 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <DollarSign size={16} className="text-green-600" />
                        <span className={isDarkMode ? 'text-slate-300' : 'text-slate-600'}>
                          ₹{ride.fare ? (ride.fare / 100).toFixed(2) : '0.00'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(ride.status)}`}>
                    {ride.status?.replace('_', ' ')}
                  </span>
                </div>

                {/* Actions */}
                {ride.status !== 'completed' && ride.status !== 'cancelled' && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setCancelModal({ isOpen: true, rideId: ride._id })}
                    className="mt-4 flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium text-sm"
                  >
                    <XCircle size={16} />
                    Cancel Ride
                  </motion.button>
                )}
              </motion.div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, i) => (
                <motion.button
                  key={i + 1}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    currentPage === i + 1
                      ? 'bg-green-600 text-white'
                      : isDarkMode ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
                  }`}
                >
                  {i + 1}
                </motion.button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Cancel Modal */}
      <Modal
        isOpen={cancelModal.isOpen}
        title="Cancel Ride"
        message="Are you sure you want to cancel this ride? The user will be notified."
        confirmText="Cancel Ride"
        cancelText="Keep Ride"
        isDanger={true}
        onConfirm={() => handleCancelRide(cancelModal.rideId)}
        onCancel={() => setCancelModal({ isOpen: false, rideId: null })}
      />
    </div>
  );
};

export default AdminRides;