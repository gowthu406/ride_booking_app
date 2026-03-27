import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({ icon: Icon, title, value, subtitle, color = 'blue' }) => {
  const colorStyles = {
    blue: 'bg-blue-50 border-blue-200 text-blue-600',
    green: 'bg-green-50 border-green-200 text-green-600',
    purple: 'bg-purple-50 border-purple-200 text-purple-600',
    orange: 'bg-orange-50 border-orange-200 text-orange-600',
  };

  const iconStyles = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
  };

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' }}
      className={`${colorStyles[color]} border rounded-xl p-6 transition-all duration-300`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-75">{title}</p>
          <p className="text-3xl font-bold mt-1">{value}</p>
          {subtitle && <p className="text-xs mt-2 opacity-60">{subtitle}</p>}
        </div>
        <div className={`${iconStyles[color]} p-3 rounded-lg`}>
          <Icon size={28} />
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;