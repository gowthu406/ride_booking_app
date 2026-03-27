import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import LoadingSpinner from '../components/LoadingSpinner';
import Modal from '../components/Modal';
import { Trash2, Shield, User, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const AdminUsers = ({ isDarkMode }) => {
  const { user: loggedInUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, userId: null });
  const [roleModal, setRoleModal] = useState({ isOpen: false, userId: null, currentRole: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('rb_token');
      const response = await axios.get('http://localhost:4001/api/admin/users', {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        timeout: 10000,
      });
      setUsers(response.data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError(error?.response?.data?.message || 'Unable to load users');
    } finally {
      setLoading(false);
    }
  };

  const handlePromoteToAdmin = async (userId) => {
    try {
      const token = localStorage.getItem('rb_token');
      await axios.patch(`http://localhost:4001/api/users/promote/${userId}`, {}, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      toast.success('User promoted to admin');
      setRoleModal({ isOpen: false, userId: null, currentRole: '' });
      fetchUsers();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to promote user');
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      const token = localStorage.getItem('rb_token');
      await axios.delete(`http://localhost:4001/api/admin/users/${userId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      toast.success('User deleted successfully');
      setDeleteModal({ isOpen: false, userId: null });
      fetchUsers();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to delete user');
    }
  };

  const filteredUsers = users.filter(user =>
    user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>User Management</h2>
          <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>Manage all system users</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className={`mb-6 flex items-center gap-2 px-4 py-3 rounded-lg border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-300'}`}>
        <Search size={20} className={isDarkMode ? 'text-slate-400' : 'text-slate-500'} />
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          className={`flex-1 bg-transparent outline-none ${isDarkMode ? 'text-white placeholder-slate-500' : 'text-slate-900'}`}
        />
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
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>Name</th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>Email</th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>Role</th>
                    <th className={`px-6 py-4 text-left text-sm font-semibold ${isDarkMode ? 'text-slate-200' : 'text-slate-700'}`}>Actions</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDarkMode ? 'divide-slate-700' : 'divide-slate-200'}`}>
                  {paginatedUsers.map((user) => (
                    <motion.tr
                      key={user._id}
                      whileHover={{ backgroundColor: isDarkMode ? '#1e293b' : '#f8fafc' }}
                      className="transition-colors"
                    >
                      <td className={`px-6 py-4 font-medium ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{user.name}</td>
                      <td className={`px-6 py-4 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>{user.email}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${
                          user.role === 'admin'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {user.role === 'admin' ? <Shield size={14} /> : <User size={14} />}
                          {user.role === 'admin' ? 'Administrator' : 'Rider'}
                        </span>
                      </td>
                      <td className="px-6 py-4 flex gap-2">
                        {user.role !== 'admin' && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setRoleModal({ isOpen: true, userId: user._id, currentRole: user.role })}
                            className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
                          >
                            Make Admin
                          </motion.button>
                        )}
                        {user.role !== 'admin' && user._id !== loggedInUser?._id && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setDeleteModal({ isOpen: true, userId: user._id })}
                            className="px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm font-medium flex items-center gap-1"
                          >
                            <Trash2 size={14} />
                            Delete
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

      {/* Delete Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        title="Delete User"
        message="Are you sure you want to delete this user? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        isDanger={true}
        onConfirm={() => handleDeleteUser(deleteModal.userId)}
        onCancel={() => setDeleteModal({ isOpen: false, userId: null })}
      />

      {/* Role Modal */}
      <Modal
        isOpen={roleModal.isOpen}
        title="Promote to Admin"
        message="This user will have full admin access. Are you sure?"
        confirmText="Promote"
        cancelText="Cancel"
        onConfirm={() => handlePromoteToAdmin(roleModal.userId)}
        onCancel={() => setRoleModal({ isOpen: false, userId: null, currentRole: '' })}
      />
    </div>
  );
};

export default AdminUsers;