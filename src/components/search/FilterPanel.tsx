import React, { useMemo } from 'react';
import { FaFilter, FaTimes, FaCheck } from 'react-icons/fa';
import { useFlight } from '@/context/FlightContext';
import { Flight, FilterState } from '@/types';
import { Button } from '@/components/ui/Button';

interface FilterContentProps {
    filters: FilterState;
    setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
    allFlights: Flight[];
    onCloseMobile?: () => void;
}

export const FilterContent = ({ filters, setFilters, allFlights, onCloseMobile }: FilterContentProps) => {
    const availableAirlines = useMemo(() => {
        const map = new Map();
        allFlights.forEach((f: Flight) => {
          if(!map.has(f.airline.id)) map.set(f.airline.id, f.airline);
        });
        return Array.from(map.values());
    }, [allFlights]);

    return (
        <div className="h-full flex flex-col">
            <div className="flex items-center justify-between mb-6 text-gray-800">
                <div className="flex items-center gap-2">
                    <FaFilter className="text-blue-600" />
                    <h3 className="font-bold text-lg">Filters</h3>
                </div>
                {onCloseMobile && (
                    <button onClick={onCloseMobile} className="p-2 bg-gray-100 rounded-full md:hidden text-gray-600">
                        <FaTimes />
                    </button>
                )}
            </div>

            <div className="mb-8">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Stops</h4>
                <div className="flex gap-2">
                {[null, 0, 1].map((stop) => (
                    <button
                    key={String(stop)}
                    onClick={() => setFilters((prev: FilterState) => ({ ...prev, stops: stop as number | null }))}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors border cursor-pointer ${
                        filters.stops === stop 
                        ? 'bg-blue-600 text-white border-blue-600' 
                        : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300'
                    }`}
                    >
                    {stop === null ? 'Any' : stop === 0 ? 'Direct' : '1+ Stop'}
                    </button>
                ))}
                </div>
            </div>

            <div className="mb-8">
                <div className="flex justify-between mb-3">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Max Price</h4>
                <span className="text-sm font-bold text-blue-700">${filters.maxPrice}</span>
                </div>
                <input 
                type="range" 
                min="100" 
                max="5000" 
                step="100"
                value={filters.maxPrice}
                onChange={(e) => setFilters((prev: FilterState) => ({ ...prev, maxPrice: Number(e.target.value) }))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
            </div>

            <div className="flex-1 overflow-y-auto pr-2">
                {availableAirlines.length > 0 && (
                <div>
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Airlines</h4>
                    <div className="space-y-3 pb-20 md:pb-0">
                    {availableAirlines.map((airline: any) => (
                        <label key={airline.id} className="flex items-center gap-3 cursor-pointer group">
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                            filters.airlines.includes(airline.id) 
                            ? 'bg-blue-600 border-blue-600 text-white' 
                            : 'bg-white border-gray-300 group-hover:border-blue-400'
                        }`}>
                            {filters.airlines.includes(airline.id) && <FaCheck size={10} />}
                        </div>
                        <input 
                            type="checkbox" 
                            className="hidden"
                            checked={filters.airlines.includes(airline.id)}
                            onChange={() => {
                            setFilters((prev: FilterState) => {
                                const exists = prev.airlines.includes(airline.id);
                                return {
                                ...prev,
                                airlines: exists 
                                    ? prev.airlines.filter(id => id !== airline.id)
                                    : [...prev.airlines, airline.id]
                                };
                            });
                            }}
                        />
                        <span className="text-sm text-gray-700 font-medium group-hover:text-blue-700">{airline.name}</span>
                        </label>
                    ))}
                    </div>
                </div>
                )}
            </div>
            
            {onCloseMobile && (
                 <div className="md:hidden mt-4">
                     <Button onClick={onCloseMobile} className="w-full">Apply Filters</Button>
                 </div>
            )}
        </div>
    );
};

export const FilterPanel = () => {
  const { filters, setFilters, allFlights } = useFlight();
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-[calc(100vh-140px)] sticky top-24 overflow-hidden">
        <FilterContent filters={filters} setFilters={setFilters} allFlights={allFlights} />
    </div>
  );
};