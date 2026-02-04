import React from 'react';
import { motion } from 'framer-motion';

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  className?: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false, icon }: ButtonProps) => {
  const baseStyle = "px-6 py-3 rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95 select-none touch-manipulation";
  const variants = {
    primary: "bg-blue-700 text-white hover:bg-blue-800 shadow-lg shadow-blue-700/[0.2]",
    secondary: "bg-white text-blue-700 border border-blue-200 hover:bg-blue-50 hover:border-blue-300 shadow-sm",
    ghost: "bg-transparent text-blue-700 hover:bg-blue-50",
  };
  
  return (
    <motion.button 
      whileHover={!disabled ? { y: -2 } : {}}
      whileTap={{ scale: 0.95 }}
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${className}`}
    >
      {icon && <span>{icon}</span>}
      {children}
    </motion.button>
  );
};