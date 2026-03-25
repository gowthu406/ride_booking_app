import React from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';

export const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  isLoading = false, 
  disabled = false,
  className = '',
  ...props 
}) => {
  const baseClass = 'font-semibold rounded-lg transition-all duration-300 flex items-center justify-center gap-2';
  
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  const variants = {
    primary: 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:shadow-lg hover:scale-105 active:scale-95',
    secondary: 'bg-slate-200 text-slate-900 hover:bg-slate-300 hover:shadow-md',
    ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
    danger: 'bg-red-500 text-white hover:bg-red-600 hover:shadow-lg',
  };

  return (
    <motion.button
      whileHover={!isLoading && !disabled ? { scale: 1.02 } : {}}
      whileTap={!isLoading && !disabled ? { scale: 0.98 } : {}}
      disabled={isLoading || disabled}
      className={`${baseClass} ${sizes[size]} ${variants[variant]} ${isLoading || disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      {...props}
    >
      {isLoading && <Spinner size="sm" />}
      {children}
    </motion.button>
  );
};

export const Card = ({ children, className = '', ...props }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    className={`card ${className}`}
    {...props}
  >
    {children}
  </motion.div>
);

export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-10 h-10',
  };

  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      className={`border-3 border-slate-200 border-t-green-500 rounded-full ${sizes[size]} ${className}`}
    />
  );
};

export const Loader = ({ text = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center gap-4 py-12">
    <Spinner size="lg" />
    <p className="text-slate-600 font-medium animate-pulse">{text}</p>
  </div>
);

export const Badge = ({ children, variant = 'info', className = '' }) => {
  const variants = {
    success: 'bg-green-100 text-green-700',
    warning: 'bg-yellow-100 text-yellow-700',
    danger: 'bg-red-100 text-red-700',
    info: 'bg-blue-100 text-blue-700',
  };

  return (
    <span className={`badge ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export const Modal = ({ isOpen, title, children, onClose, footer = null }) => {
  if (!isOpen) return null;

  const modalContent = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4"
      >
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        </div>
        <div className="p-6">
          {children}
        </div>
        {footer && <div className="p-6 border-t border-slate-200 flex gap-3">{footer}</div>}
      </motion.div>
    </motion.div>
  );

  return createPortal(modalContent, document.body);
};

export const InputField = ({ label, error, ...props }) => (
  <div className="flex flex-col gap-2">
    {label && <label className="text-sm font-semibold text-slate-700">{label}</label>}
    <input className="input-field" {...props} />
    {error && <p className="text-xs text-red-500 font-medium">{error}</p>}
  </div>
);

export const Skeleton = ({ width = 'w-full', height = 'h-4', count = 1, className = '' }) => (
  <div className={`space-y-3 ${className}`}>
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className={`${width} ${height} bg-slate-200 rounded-lg animate-pulse`} />
    ))}
  </div>
);
