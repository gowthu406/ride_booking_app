import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, Users, Zap, CreditCard } from 'lucide-react';

const isSuccessfulPayment = (status) => ['paid', 'completed', 'success', 'captured'].includes(String(status || '').toLowerCase());

const AdminStats = ({ isDarkMode }) => {
  const [stats, setStats] = useState({
    users: 0,
    rides: 0,
    revenue: 0,
    activeRides: 0,
    ridesPerDay: [],
    revenueData: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('rb_token');
      const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

      const [users, rides, payments] = await Promise.all([
        axios.get('http://localhost:4001/api/admin/users', { headers, timeout: 5000 }).catch(() => ({ data: { users: [] } })),
        axios.get('http://localhost:4002/api/admin/rides', { headers, timeout: 5000 }).catch(() => ({ data: { rides: [] } })),
        axios.get('http://localhost:4004/api/admin/payments', { headers, timeout: 5000 }).catch(() => ({ data: { payments: [] } })),
      ]);

      const riderUsers = (users.data?.users || []).filter((u) => u?.role !== 'admin');
      const totalUsers = riderUsers.length;
      const totalRides = rides.data?.rides?.length || 0;
      const totalRevenue = (payments.data?.payments || [])
        .filter((p) => isSuccessfulPayment(p?.status))
        .reduce((sum, p) => sum + Number(p?.amount || 0), 0);
      const activeRides = rides.data?.rides?.filter(r => r.status === 'in_progress').length || 0;

      // Generate sample chart data
      const ridesPerDay = generateChartData('rides', rides.data?.rides || []);
      const revenueData = generateChartData('revenue', payments.data?.payments || []);

      setStats({
        users: totalUsers,
        rides: totalRides,
        revenue: totalRevenue,
        activeRides,
        ridesPerDay,
        revenueData,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
      setError(error?.message || 'Unable to load statistics');
    } finally {
      setLoading(false);
    }
  };

  const generateChartData = (type, data = []) => {
    const days = 7;
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      if (type === 'rides') {
        const count = data.filter(r => {
          const rideDate = new Date(r.createdAt || '');
          return rideDate.toLocaleDateString() === date.toLocaleDateString();
        }).length;
        result.push({ name: dateStr, rides: count });
      } else {
        const amount = data.filter(p => {
          const paymentDate = new Date(p.createdAt || '');
          return paymentDate.toLocaleDateString() === date.toLocaleDateString() && isSuccessfulPayment(p?.status);
        }).reduce((sum, p) => sum + (p.amount || 0), 0);
        result.push({ name: dateStr, revenue: amount / 100 });
      }
    }
    return result;
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Statistics & Analytics</h2>
        <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>Platform insights and performance metrics</p>
      </div>

      {/* Error */}
      {error && <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">{error}</div>}

      {/* Loading */}
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          {/* Key Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard icon={Users} title="Total Riders" value={stats.users} color="blue" />
            <StatCard icon={Zap} title="Total Rides" value={stats.rides} color="green" />
            <StatCard icon={CreditCard} title="Total Revenue" value={`₹${(stats.revenue / 100).toFixed(2)}`} color="purple" />
            <StatCard icon={TrendingUp} title="Active Rides" value={stats.activeRides} color="orange" />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Rides Per Day */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-lg border p-6 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
            >
              <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Rides Per Day (Last 7 Days)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.ridesPerDay}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#475569' : '#e2e8f0'} />
                  <XAxis dataKey="name" stroke={isDarkMode ? '#94a3b8' : '#64748b'} />
                  <YAxis stroke={isDarkMode ? '#94a3b8' : '#64748b'} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDarkMode ? '#1e293b' : '#fff',
                      border: `1px solid ${isDarkMode ? '#475569' : '#e2e8f0'}`,
                      borderRadius: '8px',
                      color: isDarkMode ? '#fff' : '#000',
                    }}
                  />
                  <Bar dataKey="rides" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Revenue Graph */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-lg border p-6 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
            >
              <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Revenue Trend (Last 7 Days)</h3>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? '#475569' : '#e2e8f0'} />
                  <XAxis dataKey="name" stroke={isDarkMode ? '#94a3b8' : '#64748b'} />
                  <YAxis stroke={isDarkMode ? '#94a3b8' : '#64748b'} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDarkMode ? '#1e293b' : '#fff',
                      border: `1px solid ${isDarkMode ? '#475569' : '#e2e8f0'}`,
                      borderRadius: '8px',
                      color: isDarkMode ? '#fff' : '#000',
                    }}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1' }} />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* Additional Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`mt-6 rounded-lg border p-6 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}
          >
            <h3 className={`text-lg font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Platform Overview</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Average Ride Fare</p>
                <p className={`text-2xl font-bold mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  ₹{stats.rides > 0 ? ((stats.revenue / stats.rides) / 100).toFixed(2) : '0.00'}
                </p>
              </div>
              <div>
                <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Rides Per Rider</p>
                <p className={`text-2xl font-bold mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {stats.users > 0 ? (stats.rides / stats.users).toFixed(2) : '0.00'}
                </p>
              </div>
              <div>
                <p className={`${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>Active Ride %</p>
                <p className={`text-2xl font-bold mt-1 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {stats.rides > 0 ? ((stats.activeRides / stats.rides) * 100).toFixed(1) : '0.0'}%
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </div>
  );
};

export default AdminStats;