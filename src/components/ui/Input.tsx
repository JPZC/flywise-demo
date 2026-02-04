import React from 'react';
import { motion } from 'framer-motion';
import { FaInfoCircle } from 'react-icons/fa';

interface InputProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  type?: string;
  min?: string;
  error?: string;
  disabled?: boolean;
}

export const CustomInput = ({ label, value, onChange, placeholder, type = "text", min, error, disabled = false }: InputProps) => (
  <div className={`flex flex-col gap-1 w-full ${disabled ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">{label}</label>
    <div className={`relative bg-gray-50 rounded-lg border transition-colors ${error ? 'border-red-400 bg-red-50' : 'border-gray-200 focus-within:border-blue-500 focus-within:bg-white'}`}>
      <input
        type={type}
        min={min}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 bg-transparent outline-none text-gray-800 font-medium placeholder-gray-400 disabled:cursor-not-allowed"
      />
      {error && (
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="absolute right-3 top-3 text-red-500">
          <FaInfoCircle />
        </motion.div>
      )}
    </div>
    {error && <span className="text-xs text-red-500 ml-1 font-medium">{error}</span>}
  </div>
);