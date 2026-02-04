import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { FaChartLine, FaCheck, FaInfoCircle } from 'react-icons/fa';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { useFlight } from '@/context/FlightContext';
import { Button } from '@/components/ui/Button';
import { formatDateShort } from '@/utils/formatters';

export const PriceTrends = () => {
  const { priceHistory, trendsLoading, fetchTrends, trendsVisible, filters } = useFlight();

  const chartData = useMemo(() => {
    return priceHistory.map(day => {
      const filteredFlights = day.flights.filter(f => {
         const matchesStops = filters.stops === null || (filters.stops === 0 ? f.stops === 0 : f.stops >= 1);
         const matchesAirline = filters.airlines.includes(f.airline.id);
         return matchesStops && matchesAirline;
      });

      let lowestPrice: number | null = null;
      if (filteredFlights.length > 0) {
        lowestPrice = Math.min(...filteredFlights.map(f => f.price));
      }

      return {
        date: day.date,
        price: lowestPrice
      };
    });
  }, [priceHistory, filters.stops, filters.airlines]);

  if (!trendsVisible) {
    return (
      <div className="flex justify-center my-8">
        <Button 
          variant="secondary" 
          onClick={fetchTrends} 
          icon={<FaChartLine />}
          className="w-full md:w-auto shadow-md hover:shadow-lg transform transition-all"
        >
          View Price Trends (Max 3 Days)
        </Button>
      </div>
    );
  }

  if (trendsLoading) {
    return (
      <div className="h-64 bg-white rounded-2xl animate-pulse w-full border border-gray-100 flex flex-col items-center justify-center gap-4 my-8">
         <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="text-gray-400 font-medium text-sm">Analyzing price trends...</p>
      </div>
    );
  }

  const hasValidData = chartData.some(d => d.price !== null);

  if (!hasValidData) {
      return (
        <div className="bg-orange-50 p-4 rounded-xl border border-orange-100 text-center text-orange-600 text-sm font-medium my-8 flex flex-col items-center gap-2">
            <FaInfoCircle size={20} />
            <p>No flights match your filter criteria for the selected dates.</p>
        </div>
      );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 my-8 overflow-hidden"
    >
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-800">Price Trends</h3>
          <p className="text-sm text-gray-400">Lowest fares for your travel window</p>
        </div>
        <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2">
           <FaCheck size={10} /> Live Updates
        </div>
      </div>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4169E1" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#4169E1" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
            <XAxis 
              dataKey="date" 
              tickFormatter={formatDateShort}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6b7280' }}
              dy={10}
            />
            <YAxis hide domain={['auto', 'auto']} />
            <RechartsTooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              formatter={(value: any) => value ? [`$${value}`, 'Lowest Price'] : ['No Flights', 'Status']}
              labelFormatter={(label) => formatDateShort(label as string)}
            />
            <Area 
              type="monotone" 
              dataKey="price" 
              stroke="#4169E1" 
              strokeWidth={3}
              fillOpacity={1} 
              fill="url(#colorPrice)" 
              animationDuration={500}
              activeDot={{ r: 6, strokeWidth: 0 }}
              connectNulls={true} 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
};