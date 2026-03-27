import React, { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AdminUsers from './AdminUsers';
import AdminRides from './AdminRides';
import AdminPayments from './AdminPayments';
import AdminStats from './AdminStats';
import AdminLayout from '../components/AdminLayout';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { BarChart3, Users, Zap, CreditCard } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const isSuccessfulPayment = (status) => ['paid', 'completed', 'success', 'captured'].includes(String(status || '').toLowerCase());

const AdminDashboard = () => {
  const { user, isAuthenticated } = useAuth();
  const [stats, setStats] = useState({ users: 0, rides: 0, revenue: 0, activeRides: 0 });
  const [loading, setLoading] = useState(true);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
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

        setStats({ users: totalUsers, rides: totalRides, revenue: totalRevenue, activeRides });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <AdminLayout>
      <div>
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Welcome to Admin Dashboard</h1>
          <p className="text-slate-600">Manage your ride-booking platform efficiently</p>
        </div>

        {/* Stats */}
        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatCard icon={Users} title="Total Riders" value={stats.users} color="blue" />
            <StatCard icon={Zap} title="Total Rides" value={stats.rides} color="green" />
            <StatCard icon={CreditCard} title="Total Revenue" value={`₹${(stats.revenue / 100).toFixed(2)}`} color="purple" />
            <StatCard icon={BarChart3} title="Active Rides" value={stats.activeRides} color="orange" />
          </div>
        )}

        {/* Routes */}
        <Routes>
          <Route index element={<Navigate to="users" replace />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="rides" element={<AdminRides />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="stats" element={<AdminStats />} />
        </Routes>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;