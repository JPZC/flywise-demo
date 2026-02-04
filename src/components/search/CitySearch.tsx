import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaMapMarkerAlt, FaPlane } from 'react-icons/fa';
import { Location } from '@/types';

interface CitySearchProps {
    label: string;
    value: Location | null;
    onChange: (val: Location) => void;
    placeholder: string;
}

export const CitySearch = ({ label, value, onChange, placeholder }: CitySearchProps) => {
  const [query, setQuery] = useState(value ? `${value.city} (${value.code})` : '');
  const [suggestions, setSuggestions] = useState<Location[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value) setQuery(`${value.city} (${value.code})`);
  }, [value]);

  useEffect(() => {
    const fetchCities = async () => {
      if (query.length > 2 && (!value || query !== `${value.city} (${value.code})`)) {
        setLoading(true);
        try {
          const res = await fetch(`/api/amadeus?action=search-location&keyword=${query}`);
          const data = await res.json();
          if (Array.isArray(data)) {
            setSuggestions(data);
            setIsOpen(true);
          }
        } catch (err) {
          console.error("Failed to fetch cities", err);
        } finally {
          setLoading(false);
        }
      } else {
        setSuggestions([]);
      }
    };

    const timer = setTimeout(fetchCities, 500);
    return () => clearTimeout(timer);
  }, [query, value]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick); 
    document.addEventListener('touchstart', handleClick); 
    return () => {
        document.removeEventListener('mousedown', handleClick);
        document.removeEventListener('touchstart', handleClick);
    };
  }, []);

  return (
    // CHANGE/FIX: Dynamic z-index. When open, we lift this container above siblings (like the 'To' input)
    <div className={`flex flex-col gap-1 w-full relative ${isOpen ? 'z-30' : 'z-20'}`} ref={containerRef}>
      <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">{label}</label>
      <div className="relative bg-gray-50 rounded-lg border border-gray-200 focus-within:border-blue-500 focus-within:bg-white transition-colors">
        <FaMapMarkerAlt className="absolute left-3 top-3.5 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if(e.target.value === '') setIsOpen(false);
          }}
          onFocus={() => query.length > 2 && setIsOpen(true)}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-3 bg-transparent outline-none text-gray-800 font-medium placeholder-gray-400"
        />
        {loading && <div className="absolute right-3 top-3.5 text-xs text-gray-400">...</div>}
      </div>
      <AnimatePresence>
        {isOpen && suggestions.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0 }}
            className="absolute top-full mt-2 w-full bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-70 max-h-60 overflow-y-auto"
          >
            {suggestions.map((loc) => (
              <div 
                key={loc.id} 
                onClick={() => {
                  onChange(loc);
                  setQuery(`${loc.city} (${loc.code})`);
                  setIsOpen(false);
                }}
                className="px-4 py-3 hover:bg-blue-50 cursor-pointer flex items-center gap-3 transition-colors border-b border-gray-50 last:border-0"
              >
                <div className="bg-blue-100 p-2 rounded-full text-blue-600"><FaPlane /></div>
                <div>
                  <p className="text-sm font-bold text-gray-800">{loc.city}, {loc.country}</p>
                  <p className="text-xs text-gray-500 font-mono">({loc.code})</p>
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};