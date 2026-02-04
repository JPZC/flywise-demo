import React from 'react';
import { FaPlaneDeparture, FaUser } from 'react-icons/fa';
import { useFlight } from '@/context/FlightContext';

export const Header = () => {
  const { scrollToSection, searchRef, resultsRef } = useFlight();

  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-40 backdrop-blur-md bg-white/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => scrollToSection(searchRef)}>
          <div className="bg-blue-700 text-white p-2 rounded-xl">
            <FaPlaneDeparture className="text-xl" />
          </div>
          <span className="text-2xl font-extrabold text-blue-900 tracking-tight inline">FlyWise</span>
        </div>
        <nav className="hidden md:flex gap-8 font-medium text-gray-600">
          <button 
            onClick={() => scrollToSection(searchRef)} 
            className="text-gray-600 hover:text-blue-700 transition-colors cursor-pointer"
          >
            Search
          </button>
          <button 
            onClick={() => scrollToSection(resultsRef)} 
            className="text-gray-600 hover:text-blue-700 transition-colors cursor-pointer"
          >
            Flights
          </button>
        </nav>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-gray-400 font-bold uppercase">My Account</p>
            <p className="text-sm font-bold text-gray-800">Traveler</p>
          </div>
          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 border border-gray-300 cursor-pointer hover:bg-gray-300 transition-colors">
            <FaUser />
          </div>
        </div>
      </div>
    </header>
  );
};