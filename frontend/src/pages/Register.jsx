import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Zap, Phone } from 'lucide-react';
import { Button, Card } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import authService from '../services/authService';

const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'rider' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = 'Name required';
    if (!form.email.trim()) newErrors.email = 'Email required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) newErrors.email = 'Invalid email';
    if (!form.phone.trim()) newErrors.phone = 'Phone number required';
    else if (!/^\d{10}$/.test(form.phone)) newErrors.phone = 'Phone must be exactly 10 digits';
    if (!form.password) newErrors.password = 'Password required';
    else if (form.password.length < 6) newErrors.password = 'Min 6 characters';
    return newErrors;
  };

  const renderField = ({
    name,
    label,
    type = 'text',
    placeholder,
    icon: Icon,
    value
  }) => (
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

  const onChange = (event) => {
    const { name } = event.target;
    const value = name === 'phone' ? event.target.value.replace(/\D/g, '').slice(0, 10) : event.target.value;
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
      const response = await authService.registerUser(form);
      const authData = response.data || {};
      login(authData);
      toast.success('Account created successfully!');
      setTimeout(() => navigate('/book-ride'), 500);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center px-4">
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
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Join Us</h1>
          <p className="text-slate-600">Create your account and start riding</p>
        </div>

        <Card className="space-y-6">
          <form onSubmit={onSubmit} className="space-y-4">
            {renderField({
              name: 'name',
              label: 'Full Name',
              placeholder: 'John Doe',
              icon: User,
              value: form.name
            })}

            {renderField({
              name: 'email',
              label: 'Email Address',
              type: 'email',
              placeholder: 'you@example.com',
              icon: Mail,
              value: form.email
            })}

            {renderField({
              name: 'phone',
              label: 'Phone Number',
              type: 'tel',
              placeholder: '10-digit number',
              icon: Phone,
              value: form.phone
            })}

            {renderField({
              name: 'password',
              label: 'Password',
              type: 'password',
              placeholder: '••••••••',
              icon: Lock,
              value: form.password
            })}

            <div>
              <label className="text-sm font-semibold text-slate-700 mb-2 block">Account Type</label>
              <select
                name="role"
                value={form.role}
                onChange={onChange}
                className="input-field"
              >
                <option value="rider">Rider</option>
                <option value="driver">Driver</option>
              </select>
            </div>

            <Button
              type="submit"
              isLoading={loading}
              disabled={loading}
              className="w-full"
            >
              Create Account
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-slate-500">Already have an account?</span>
            </div>
          </div>

          <Link to="/login">
            <Button variant="secondary" className="w-full">
              Sign In
            </Button>
          </Link>
        </Card>

        <p className="text-center text-xs text-slate-500 mt-6">
          By continuing, you agree to our Terms & Privacy Policy
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
