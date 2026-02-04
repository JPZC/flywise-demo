import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUser, FaChevronDown, FaCheck } from 'react-icons/fa';
import { CabinClass } from '@/types';
import { formatClassLabel } from '@/utils/formatters';

interface TravelerSelectorProps {
    searchParams: any;
    setSearchParams: React.Dispatch<React.SetStateAction<any>>;
}

export const TravelerSelector = ({ searchParams, setSearchParams }: TravelerSelectorProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent | TouchEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('touchstart', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, []);

    return (
        <div className="relative z-50" ref={ref}>
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 text-sm font-bold text-gray-700 hover:text-blue-700 transition-colors bg-gray-50 px-4 py-2 rounded-xl border border-gray-200 hover:border-blue-300 cursor-pointer"
            >
                <FaUser className="text-blue-600" />
                <span className="truncate max-w-[150px] md:max-w-none">{searchParams.passengers} Traveler(s) - {formatClassLabel(searchParams.cabinClass)}</span>
                <FaChevronDown className={`ml-2 text-gray-400 text-xs transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 p-5 z-50"
                    >
                        <div className="mb-6">
                            <label className="text-xs font-bold text-gray-500 uppercase flex justify-between">
                                Passengers <span className="text-blue-600">Max 6</span>
                            </label>
                            <div className="flex items-center justify-between mt-3 bg-gray-50 p-2 rounded-lg border border-gray-100">
                                <button onClick={() => setSearchParams((p:any) => ({...p, passengers: Math.max(1, p.passengers - 1)}))} className="w-8 h-8 rounded-full bg-white shadow-sm text-gray-600 hover:text-blue-600 cursor-pointer flex items-center justify-center font-bold text-lg border border-gray-100">-</button>
                                <span className="font-bold text-lg text-gray-800">{searchParams.passengers}</span>
                                <button 
                                    onClick={() => setSearchParams((p:any) => ({...p, passengers: Math.min(6, p.passengers + 1)}))} 
                                    className={`w-8 h-8 rounded-full flex items-center justify-center border border-gray-100 shadow-sm font-bold text-lg ${searchParams.passengers >= 6 ? 'bg-gray-100 text-gray-300 cursor-not-allowed' : 'bg-white text-blue-600 cursor-pointer hover:bg-blue-50'}`}
                                >
                                    +
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase">Class</label>
                            <div className="flex flex-col gap-1 mt-2">
                                {['economy', 'premium-economy', 'business', 'first'].map(cls => (
                                    <div 
                                        key={cls}
                                        onClick={() => {
                                            setSearchParams((p:any) => ({...p, cabinClass: cls as CabinClass}));
                                            setIsOpen(false);
                                        }}
                                        className={`px-3 py-3 rounded-lg text-sm font-medium cursor-pointer transition-colors flex items-center justify-between ${searchParams.cabinClass === cls ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50 text-gray-600'}`}
                                    >
                                        {formatClassLabel(cls)}
                                        {searchParams.cabinClass === cls && <FaCheck size={12} />}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};