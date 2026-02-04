import React, { useMemo, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaArrowRight, FaPlane, FaInfoCircle, FaFilter } from 'react-icons/fa';
import { FlightProvider, useFlight } from '@/context/FlightContext';
import { FlightType } from '@/types';

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { CustomInput } from '@/components/ui/Input';
import { SkeletonCard } from '@/components/ui/Skeleton';

import { CitySearch } from '@/components/search/CitySearch';
import { TravelerSelector } from '@/components/search/TravelerSelector';
import { FilterPanel, FilterContent } from '@/components/search/FilterPanel';
import { PriceTrends } from '@/components/search/PriceTrends';
import { FlightCard } from '@/components/search/FlightCard';

// FIX: Moved Modal to be self-contained and use inset-x-0
const MobileFilterModal = () => {
    const { isMobileFilterOpen, setIsMobileFilterOpen, filters, setFilters, allFlights } = useFlight();
    
    // Lock body scroll
    useEffect(() => {
        if (isMobileFilterOpen) {
            document.body.style.overflow = 'hidden';
            // Also lock touch move on body to prevent background scrolling on iOS
            document.body.style.position = 'fixed';
            document.body.style.width = '100%';
        } else {
            document.body.style.overflow = 'unset';
            document.body.style.position = 'static';
            document.body.style.width = 'auto';
        }
        return () => { 
            document.body.style.overflow = 'unset';
            document.body.style.position = 'static';
            document.body.style.width = 'auto';
        };
    }, [isMobileFilterOpen]);

    return (
        <AnimatePresence>
            {isMobileFilterOpen && (
                <>
                    <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 0.5 }} 
                        exit={{ opacity: 0 }}
                        onClick={() => setIsMobileFilterOpen(false)}
                        className="fixed inset-0 bg-black z-50 md:hidden touch-none"
                    />
                    <motion.div 
                        initial={{ y: "100%" }} 
                        animate={{ y: 0 }} 
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 500 }}
                        // FIX: Use inset-x-0 instead of w-full to guarantee viewport width snapping
                        // FIX: Added max-h-[85vh] to ensure it fits vertically
                        className="fixed bottom-0 inset-x-0 h-[85vh] bg-white rounded-t-3xl z-50 p-6 md:hidden shadow-2xl overflow-hidden flex flex-col"
                    >
                         <div className="flex-1 overflow-hidden h-full flex flex-col">
                             <FilterContent 
                                filters={filters} 
                                setFilters={setFilters} 
                                allFlights={allFlights} 
                                onCloseMobile={() => setIsMobileFilterOpen(false)} 
                             />
                         </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}

const FlyWiseContent = () => {
  const { 
    searchParams, setSearchParams, 
    flights, allFlights, loading, error, 
    triggerSearch, searchRef, resultsRef, 
    lastSearch, setFilters, setIsMobileFilterOpen 
  } = useFlight();

  const resultTitle = useMemo(() => {
    if (loading) return 'Searching for flights...';
    if (!lastSearch) return 'Ready to Explore?';
    
    if (lastSearch.origin && lastSearch.destination) {
      return `Flights from ${lastSearch.origin.city} to ${lastSearch.destination.city}`;
    }
    return 'Results';
  }, [loading, lastSearch]);

  return (
      <div className="min-h-screen bg-gray-50 font-sans text-gray-800 overflow-x-hidden w-full relative" ref={searchRef} style={{ fontFamily: '"Outfit", sans-serif' }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;700;800&display=swap');
          ::-webkit-scrollbar { width: 6px; }
          ::-webkit-scrollbar-track { background: transparent; }
          ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        `}</style>
        
        {/* FIX: Render Modal here at root level, outside of padding/flex containers */}
        <MobileFilterModal />

        <Header />

        {/* --- HERO SEARCH SECTION --- */}
        <div className="bg-blue-900 relative pb-12 pt-12" >
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
             <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
          </div>
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="bg-white rounded-3xl p-6 lg:p-8 shadow-2xl shadow-blue-900/50">
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div className="bg-gray-100 p-1 rounded-xl inline-flex relative">
                  {['one-way', 'round-trip'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setSearchParams(prev => ({ ...prev, tripType: type as FlightType }))}
                      className={`relative px-4 py-2 text-sm font-bold rounded-lg transition-all z-10 capitalize cursor-pointer ${
                        searchParams.tripType === type ? 'text-blue-700 bg-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      {type.replace('-', ' ')}
                    </button>
                  ))}
                </div>

                <TravelerSelector searchParams={searchParams} setSearchParams={setSearchParams} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-6 lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 relative">
                  <CitySearch 
                    label="From" 
                    placeholder="City name" 
                    value={searchParams.origin} 
                    onChange={(loc) => setSearchParams(p => ({...p, origin: loc}))} 
                  />
                  
                  <button 
                    onClick={() => setSearchParams(p => ({...p, origin: p.destination, destination: p.origin}))}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[calc(50%-10px)] z-30 w-8 h-8 bg-white border border-gray-200 rounded-full shadow-md flex items-center justify-center text-blue-600 hover:bg-blue-50 transition-all duration-300 cursor-pointer hidden sm:flex hover:rotate-180"
                  >
                    <FaArrowRight className="transform" size={12} />
                  </button>

                  <CitySearch 
                    label="To" 
                    placeholder="Where to?" 
                    value={searchParams.destination} 
                    onChange={(loc) => setSearchParams(p => ({...p, destination: loc}))} 
                  />
                </div>

                <div className="md:col-span-6 lg:col-span-5 grid grid-cols-2 gap-4">
                  <CustomInput 
                    type="date" 
                    label="Departure" 
                    value={searchParams.departureDate} 
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(val: string) => setSearchParams(p => ({...p, departureDate: val}))} 
                  />
                  <CustomInput 
                    type="date" 
                    label="Return" 
                    value={searchParams.returnDate} 
                    min={searchParams.departureDate}
                    disabled={searchParams.tripType === 'one-way'}
                    onChange={(val: string) => setSearchParams(p => ({...p, returnDate: val}))} 
                  />
                </div>

                <div className="md:col-span-12 lg:col-span-2 flex items-end">
                  <Button onClick={triggerSearch} className="w-full h-[50px] !mt-0" disabled={loading}>
                    {loading ? 'Searching...' : 'Explore'}
                  </Button>
                </div>
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }} 
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="mt-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl flex items-center gap-3 text-sm font-medium"
                  >
                    <FaInfoCircle /> {error}
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          </div>
        </div>

        {/* --- MAIN CONTENT --- */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" ref={resultsRef}>
          <div className="flex flex-col lg:flex-row gap-8 relative">
            
            <aside className="w-full lg:w-1/4 hidden lg:block">
              <FilterPanel />
            </aside>

            {/* FIX: Added overflow-hidden to main to constrain internal charts/lists */}
            <main className="flex-1 w-full max-w-full overflow-hidden">
              
              <div className="flex justify-between items-end mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    {resultTitle}
                  </h2>
                  <p className="text-gray-500 text-sm mt-1">
                    {loading ? 'Analyzing best routes...' : `${flights.length} flights found`}
                  </p>
                </div>
                {allFlights.length > 0 && !loading && (
                    <Button 
                        variant="secondary" 
                        className="lg:hidden !py-2 !px-4" 
                        onClick={() => setIsMobileFilterOpen(true)}
                        icon={<FaFilter />}
                    >
                        Filters
                    </Button>
                )}
              </div>

              {allFlights.length > 0 && !loading && (
                  <PriceTrends />
              )}

              <div className="space-y-4">
                {loading ? (
                    <>
                      <SkeletonCard />
                      <SkeletonCard />
                      <SkeletonCard />
                    </>
                ) : flights.length > 0 ? (
                  <AnimatePresence mode="popLayout">
                    {flights.map((flight) => (
                      <FlightCard key={flight.id} flight={flight} />
                    ))}
                  </AnimatePresence>
                ) : (
                  <div className="text-center py-20 bg-white rounded-2xl border border-gray-200 border-dashed">
                    <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400 text-3xl">
                      <FaPlane />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800">No flights found</h3>
                    <p className="text-gray-500 mt-2">Try adjusting your filters or dates.</p>
                    <button 
                      onClick={() => {
                          const uniqueAirlines = Array.from(new Set(allFlights.map(f => f.airline.id)));
                          setFilters({ maxPrice: 3000, stops: null, airlines: uniqueAirlines });
                      }}
                      className="mt-6 text-blue-600 font-bold hover:underline cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  </div>
                )}
              </div>

            </main>
          </div>
        </div>
        
        <Footer />
      </div>
  );
};

const FlyWiseApp = () => (
  <FlightProvider>
    <FlyWiseContent />
  </FlightProvider>
);

export default FlyWiseApp;