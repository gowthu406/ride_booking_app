import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, MapPin, CreditCard, User, LogOut, Menu, X, History, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './UI';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const navItems = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Book Ride', path: '/book-ride', icon: MapPin },
    { label: 'Status', path: '/ride-status', icon: MapPin },
    { label: 'History', path: '/ride-history', icon: History },
    { label: 'Payment', path: '/payment', icon: CreditCard },
    { label: 'Profile', path: '/profile', icon: User },
  ];

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/');

  return (
    <div className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">R</span>
            </div>
            <span className="font-bold text-lg text-slate-900 hidden sm:inline">Ride</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(({ label, path, icon: Icon }) => (
              <Link key={path} to={path}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                    isActive(path)
                      ? 'text-green-600 bg-green-50'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon size={18} />
                  <span className="text-sm font-medium">{label}</span>
                  {isActive(path) && (
                    <motion.div
                      layoutId="underline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-green-500 to-green-600"
                    />
                  )}
                </motion.div>
              </Link>
            ))}
            
            {/* Admin Panel Link for Admins */}
            {user?.role === 'admin' && (
              <Link to="/admin">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                    isActive('/admin')
                      ? 'text-green-600 bg-green-50'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Shield size={18} />
                  <span className="text-sm font-medium">Admin</span>
                  {isActive('/admin') && (
                    <motion.div
                      layoutId="underline"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-green-500 to-green-600"
                    />
                  )}
                </motion.div>
              </Link>
            )}
          </div>

          {/* User Profile / Auth Buttons */}
          <div className="flex items-center gap-3">
            {isAuthenticated && user ? (
              <div className="relative">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowProfile(!showProfile)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 transition-all duration-300"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center text-white text-sm font-bold">
                    {user.email?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-slate-900 hidden sm:inline">{user.email?.split('@')[0]}</span>
                </motion.button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {showProfile && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -10 }}
                      className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg p-3 border border-slate-200"
                      onClick={() => setShowProfile(false)}
                    >
                      <div className="pb-3 border-b border-slate-200">
                        <p className="text-sm font-semibold text-slate-900">{user.email}</p>
                        <p className="text-xs text-slate-500">{user.role}</p>
                      </div>
                      {user?.role === 'admin' && (
                        <Link to="/admin">
                          <button className="w-full mt-2 flex items-center gap-2 px-3 py-2 rounded-lg text-green-600 hover:bg-green-50 transition-all duration-300">
                            <Shield size={16} />
                            <span className="text-sm font-medium">Admin Panel</span>
                          </button>
                        </Link>
                      )}
                      <button
                        onClick={logout}
                        className="w-full mt-2 flex items-center gap-2 px-3 py-2 rounded-lg text-red-600 hover:bg-red-50 transition-all duration-300"
                      >
                        <LogOut size={16} />
                        <span className="text-sm font-medium">Logout</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm">Login</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">Sign Up</Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-slate-100"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-slate-200 py-4 space-y-2"
            >
              {navItems.map(({ label, path, icon: Icon }) => (
                <Link key={path} to={path} onClick={() => setIsOpen(false)}>
                  <div
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                      isActive(path)
                        ? 'bg-green-50 text-green-600'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{label}</span>
                  </div>
                </Link>
              ))}
              
              {/* Mobile Admin Link */}
              {user?.role === 'admin' && (
                <Link to="/admin" onClick={() => setIsOpen(false)}>
                  <div className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                    isActive('/admin')
                      ? 'bg-green-50 text-green-600'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}>
                    <Shield size={20} />
                    <span className="font-medium">Admin Panel</span>
                  </div>
                </Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Navbar;
