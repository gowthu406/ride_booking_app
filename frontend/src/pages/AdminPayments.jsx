import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import StatCard from '../components/StatCard';
import { DollarSign, Wallet, TrendingUp, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';

const isSuccessfulPayment = (status) => ['paid', 'completed', 'success', 'captured'].includes(String(status || '').toLowerCase());

const AdminPayments = ({ isDarkMode }) => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refundModal, setRefundModal] = useState({ isOpen: false, paymentId: null });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('rb_token');
      const response = await axios.get('http://localhost:4004/api/admin/payments', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        timeout: 10000,
      });
      setPayments(response.data.payments);
    } catch (error) {
      console.error('Error fetching payments:', error);
      setError(error?.response?.data?.message || 'Unable to load payments');
    } finally {
      setLoading(false);
    }
  };

  const handleRefund = async (paymentId) => {
    try {
      const token = localStorage.getItem('rb_token');
      await axios.post(`http://localhost:4004/api/admin/payments/${paymentId}/refund`, {}, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      toast.success('Refund processed successfully');
      setRefundModal({ isOpen: false, paymentId: null });
      fetchPayments();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to process refund');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      paid: 'bg-green-100 text-green-800',
      completed: 'bg-green-100 text-green-800',
      captured: 'bg-green-100 text-green-800',
      success: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      failed: 'bg-red-100 text-red-800',
      refunded: 'bg-blue-100 text-blue-800',
    };
    return colors[String(status || '').toLowerCase()] || 'bg-gray-100 text-gray-800';
  };

  const totalRevenue = payments
    .filter((p) => isSuccessfulPayment(p?.status))
    .reduce((sum, p) => sum + Number(p?.amount || 0), 0);
  const successfulPayments = payments.filter((p) => isSuccessfulPayment(p?.status)).length;
  const failedPayments = payments.filter((p) => String(p?.status || '').toLowerCase() === 'failed').length;

  const paginatedPayments = payments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(payments.length / itemsPerPage);

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Payments Management</h2>
        <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>Track all transactions and revenue</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <StatCard icon={DollarSign} title="Total Revenue" value={`₹${(totalRevenue / 100).toFixed(2)}`} color="green" />
        <StatCard icon={Wallet} title="Success" value={successfulPayments} color="blue" />
        <StatCard icon={TrendingUp} title="Failed" value={failedPayments} color="orange" />
      </div>

      {/* Error */}
      {error && <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">{error}</div>}

      {/* Loading */}
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          {/* Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-lg border overflow-hidden ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
          >
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={isDarkMode ? 'bg-slate-700' : 'bg-slate-100'}>
                  <tr>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>Transaction ID</th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>Amount</th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>Status</th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>Date</th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>Actions</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDarkMode ? 'divide-slate-700' : 'divide-slate-200'}`}>
                  {paginatedPayments.map((payment) => (
                    <motion.tr
                      key={payment._id}
                      whileHover={{ backgroundColor: isDarkMode ? '#1e293b' : '#f8fafc' }}
                      className="transition-colors"
                    >
                      <td className={`px-6 py-4 font-mono text-sm ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        {payment._id?.slice(-8) || 'N/A'}
                      </td>
                      <td className={`px-6 py-4 font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        ₹{payment.amount ? (payment.amount / 100).toFixed(2) : '0.00'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(payment.status)}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className={`px-6 py-4 text-sm ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                        {payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        {isSuccessfulPayment(payment?.status) && String(payment?.status || '').toLowerCase() !== 'refunded' && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setRefundModal({ isOpen: true, paymentId: payment._id })}
                            className="flex items-center gap-1 px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                          >
                            <RotateCcw size={14} />
                            Refund
                          </motion.button>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex justify-center gap-2">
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

      {/* Refund Modal */}
      <Modal
        isOpen={refundModal.isOpen}
        title="Process Refund"
        message="Are you sure you want to refund this payment? The user will receive the amount back to their original payment method."
        confirmText="Process Refund"
        cancelText="Cancel"
        isDanger={true}
        onConfirm={() => handleRefund(refundModal.paymentId)}
        onCancel={() => setRefundModal({ isOpen: false, paymentId: null })}
      />
    </div>
  );
};

export default AdminPayments;