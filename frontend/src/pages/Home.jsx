import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, MapPin, Lock, ArrowRight } from 'lucide-react';
import { Button, Card } from '../components/UI';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: Zap,
      title: 'Fast Booking',
      description: 'Book your ride in seconds with our intuitive interface',
      gradient: 'from-yellow-400 to-orange-500',
    },
    {
      icon: MapPin,
      title: 'Live Tracking',
      description: 'Track your driver in real-time with GPS updates',
      gradient: 'from-blue-400 to-cyan-500',
    },
    {
      icon: Lock,
      title: 'Secure Payment',
      description: 'Safe and encrypted payment methods for peace of mind',
      gradient: 'from-green-400 to-emerald-500',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2, delayChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <motion.div
        className="relative px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36 max-w-7xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-green-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div className="space-y-8" variants={itemVariants}>
            <div className="space-y-4">
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 leading-tight">
                Your <span className="bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">Ride</span> Awaits
              </h1>
              <p className="text-lg sm:text-xl text-slate-600 max-w-md">
                Experience the seamless way to book rides. Swift, safe, and always reliable.
              </p>
            </div>

            <motion.div className="flex flex-col sm:flex-row gap-4" variants={itemVariants}>
              {isAuthenticated ? (
                <>
                  <Button onClick={() => navigate('/book-ride')} className="w-full sm:w-auto flex gap-2">
                    <MapPin size={20} /> Book a Ride
                  </Button>
                  <Button variant="secondary" onClick={() => navigate('/ride-status')} className="w-full sm:w-auto">
                    Track Ride
                  </Button>
                </>
              ) : (
                <>
                  <Button onClick={() => navigate('/register')} className="w-full sm:w-auto flex gap-2">
                    Get Started <ArrowRight size={20} />
                  </Button>
                  <Button variant="secondary" onClick={() => navigate('/login')} className="w-full sm:w-auto">
                    Sign In
                  </Button>
                </>
              )}
            </motion.div>

            <motion.div className="grid grid-cols-3 gap-4 pt-8" variants={itemVariants}>
              {[
                { number: '10K+', label: 'Active Riders' },
                { number: '500+', label: 'Drivers' },
                { number: '4.8★', label: 'Rating' },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl font-bold text-slate-900">{stat.number}</p>
                  <p className="text-xs text-slate-600 mt-1">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div className="hidden lg:flex items-center justify-center" variants={itemVariants}>
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="relative w-full h-96 bg-gradient-to-br from-green-100 to-emerald-100 rounded-3xl flex items-center justify-center"
            >
              <div className="text-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                  className="inline-block"
                >
                  <MapPin className="w-24 h-24 text-green-500 opacity-80" />
                </motion.div>
                <p className="mt-4 text-slate-600 font-semibold">Live Tracking</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        className="px-4 sm:px-6 lg:px-8 py-20 max-w-7xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
      >
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">Why Choose Us</h2>
          <p className="text-lg text-slate-600">Everything you need for a perfect ride</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            return (
              <motion.div key={idx} variants={itemVariants}>
                <Card className="h-full hover:shadow-xl group cursor-pointer">
                  <div className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${feature.gradient} text-white mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">{feature.title}</h3>
                  <p className="text-slate-600 leading-relaxed">{feature.description}</p>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      <motion.div
        className="px-4 sm:px-6 lg:px-8 py-16 max-w-7xl mx-auto"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
      >
        <Card className="bg-gradient-to-r from-green-500 to-emerald-600 text-white text-center py-12">
          <h2 className="text-3xl font-bold mb-4">Ready for your next ride?</h2>
          <p className="text-green-100 mb-8 max-w-md mx-auto">Join thousands of happy riders</p>
          <Button
            variant="primary"
            className="bg-white text-green-600"
            onClick={() => navigate(isAuthenticated ? '/book-ride' : '/register')}
          >
            {isAuthenticated ? 'Book Now' : 'Sign Up Today'}
          </Button>
        </Card>
      </motion.div>
    </div>
  );
};

export default Home;
