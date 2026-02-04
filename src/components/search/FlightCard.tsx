import React from 'react';
import { motion } from 'framer-motion';
import { FaPlane, FaArrowRight } from 'react-icons/fa';
import { Flight } from '@/types';
import { getAirlineColor } from '@/utils/ui';
import { formatTime, formatFlightClassLabel } from '@/utils/formatters';
import { Button } from '@/components/ui/Button';
import { ClickableTooltip } from '@/components/ui/Tooltip';

export const FlightCard = ({ flight }: { flight: Flight }) => {
  const airlineColor = getAirlineColor(flight.airline.name);

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:border-blue-200 transition-all duration-300 group"
    >
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-4 w-full md:w-1/4">
          <div 
            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-md shrink-0" 
            style={{ backgroundColor: airlineColor }}
          >
            {flight.airline.name.charAt(0)}
          </div>
          <div>
            <h4 className="font-bold text-gray-800 text-sm">{flight.airline.name}</h4>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{formatFlightClassLabel(flight.cabinClass)}</span>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center w-full">
          <div className="text-center cursor-pointer">
            <p className="text-2xl font-bold text-gray-800">{formatTime(flight.departureTime)}</p>
            <ClickableTooltip content={flight.origin.airportName || `${flight.origin.city} Airport`}>
                <p className="text-sm text-gray-500 font-medium border-b border-dashed border-gray-300 inline-block hover:text-blue-600 transition-colors">
                    {flight.origin.code}
                </p>
            </ClickableTooltip>
          </div>
          
          <div className="flex flex-col items-center px-2 md:px-4 w-full max-w-[140px] md:max-w-[200px]">
            <p className="text-xs text-gray-400 mb-2">{flight.duration}</p>
            <div className="w-full h-[2px] bg-gray-200 relative">
              <div className="absolute top-1/2 left-0 w-2 h-2 rounded-full bg-blue-500 -translate-y-1/2"></div>
              <div className="absolute top-1/2 right-0 w-2 h-2 rounded-full bg-blue-500 -translate-y-1/2"></div>
              <FaPlane className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-blue-500 bg-white px-1 w-6 h-6" />
            </div>
            <p className={`text-xs mt-2 font-medium ${flight.stops === 0 ? 'text-green-600' : 'text-orange-500'}`}>
              {flight.stops === 0 ? 'Direct' : `${flight.stops} Stop${flight.stops > 1 ? 's' : ''}`}
            </p>
          </div>

          <div className="text-center cursor-pointer">
            <p className="text-2xl font-bold text-gray-800">{formatTime(flight.arrivalTime)}</p>
              <ClickableTooltip content={flight.destination.airportName || `${flight.destination.city} Airport`}>
                <p className="text-sm text-gray-500 font-medium border-b border-dashed border-gray-300 inline-block hover:text-blue-600 transition-colors">
                    {flight.destination.code}
                </p>
            </ClickableTooltip>
          </div>
        </div>

        <div className="flex flex-row md:flex-col items-center justify-between w-full md:w-auto gap-4 border-t md:border-t-0 md:border-l border-gray-100 pt-4 md:pt-0 md:pl-6">
          <div className="text-right flex flex-col items-start md:items-end w-full md:w-auto">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide">Total</p>
            <p className="text-3xl font-extrabold text-blue-700">${flight.price.toFixed(0)}</p>
          </div>
          <Button className="w-auto text-sm py-2 px-6">
            Select <FaArrowRight size={12} />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};