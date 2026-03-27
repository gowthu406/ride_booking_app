import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Zap } from 'lucide-react';
import { Button, Card } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import authService from '../services/authService';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!form.email.trim()) newErrors.email = 'Email required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = 'Invalid email';
    if (!form.password) newErrors.password = 'Password required';
    return newErrors;
  };

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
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
      const response = await authService.loginUser(form);
      const authData = response.data || {};
      login(authData);
      toast.success('Login successful!');
      
      // Check user role and redirect accordingly
      const userRole = authData?.user?.role || authData?.role;
      const redirectPath = userRole === 'admin' ? '/admin' : '/';
      
      setTimeout(() => navigate(redirectPath), 500);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to login');
    } finally {
      setLoading(false);
    }
  };

  const renderField = ({ name, label, type = 'text', placeholder, icon: Icon, value }) => (
    <motion.div whileHover={{ scale: 1.02 }}>
      <label className="block text-sm font-semibold text-slate-700 mb-2">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          name={name}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="input-field pl-10"
        />
      </div>
      {errors[name] ? <p className="text-xs text-red-500 font-medium mt-1">{errors[name]}</p> : null}
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-green-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <motion.div
            className="inline-flex w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-xl items-center justify-center mb-4"
            whileHover={{ scale: 1.1 }}
          >
            <Zap className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Welcome Back</h1>
          <p className="text-slate-600">Sign in to continue your rides</p>
        </div>

        <Card className="space-y-6">
          <form onSubmit={onSubmit} className="space-y-4">
            {renderField({
              name: 'email',
              label: 'Email Address',
              type: 'email',
              placeholder: 'you@example.com',
              icon: Mail,
              value: form.email
            })}

            {renderField({
              name: 'password',
              label: 'Password',
              type: 'password',
              placeholder: '••••••••',
              icon: Lock,
              value: form.password
            })}

            <Button
              type="submit"
              isLoading={loading}
              disabled={loading}
              className="w-full"
            >
              Sign In
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-slate-500">Don't have an account?</span>
            </div>
          </div>

          <Link to="/register">
            <Button variant="secondary" className="w-full">
              Create Account
            </Button>
          </Link>
        </Card>

        <p className="text-center text-xs text-slate-500 mt-6">
          Test credentials: test@example.com / password
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
