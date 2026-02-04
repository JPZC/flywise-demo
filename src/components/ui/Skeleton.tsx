import React from 'react';

export const SkeletonCard = () => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 animate-pulse">
    <div className="flex flex-col md:flex-row gap-6 items-center">
      <div className="flex items-center gap-4 w-full md:w-1/4">
        <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
        <div className="space-y-2">
          <div className="h-4 w-24 bg-gray-200 rounded"></div>
          <div className="h-3 w-16 bg-gray-200 rounded"></div>
        </div>
      </div>
      <div className="flex-1 w-full h-16 bg-gray-100 rounded-lg"></div>
      <div className="w-full md:w-32 h-16 bg-gray-200 rounded-lg"></div>
    </div>
  </div>
);