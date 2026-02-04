import React from 'react';
import { FaPlaneDeparture } from 'react-icons/fa';

export const Footer = () => (
  <footer className="bg-white border-t border-gray-100 py-8 mt-12">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-2">
          <div className="bg-blue-700 text-white p-2 rounded-lg">
            <FaPlaneDeparture className="text-sm" />
          </div>
          <span className="text-xl font-extrabold text-blue-900 tracking-tight">FlyWise</span>
        </div>
        <div className="flex gap-6 text-sm text-gray-500 font-medium">
          <a href="#" className="hover:text-blue-700">Privacy Policy</a>
          <a href="#" className="hover:text-blue-700">Terms of Service</a>
          <a href="#" className="hover:text-blue-700">Support</a>
        </div>
        <p className="text-sm text-gray-400">© 2026 FlyWise Inc.</p>
      </div>
    </div>
  </footer>
);