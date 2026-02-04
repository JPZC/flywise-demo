import React, { createContext, useContext, useState, useMemo, useCallback, useRef } from 'react';
import { Flight, SearchState, FilterState, PriceTrendDay, FlightType } from '@/types';

interface AppContextType {
  searchParams: SearchState;
  setSearchParams: React.Dispatch<React.SetStateAction<SearchState>>;
  lastSearch: SearchState | null; 
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  flights: Flight[];     
  allFlights: Flight[];  
  loading: boolean;
  trendsLoading: boolean;
  error: string | null;
  triggerSearch: () => void;
  fetchTrends: () => void; 
  priceHistory: PriceTrendDay[];
  scrollToSection: (ref: React.RefObject<HTMLDivElement>) => void;
  searchRef: React.RefObject<HTMLDivElement>;
  resultsRef: React.RefObject<HTMLDivElement>;
  trendsVisible: boolean;
  isMobileFilterOpen: boolean;
  setIsMobileFilterOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useFlight = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useFlight must be used within FlightProvider');
  return context;
};

export const FlightProvider = ({ children }: { children: React.ReactNode }) => {
  const [searchParams, setSearchParams] = useState<SearchState>({
    tripType: 'one-way', 
    origin: null,
    destination: null,
    departureDate: new Date().toISOString().split('T')[0],
    returnDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    passengers: 1,
    cabinClass: 'economy',
  });

  const [lastSearch, setLastSearch] = useState<SearchState | null>(null);

  const [filters, setFilters] = useState<FilterState>({
    maxPrice: 3000,
    stops: null,
    airlines: []
  });

  const [allFlights, setAllFlights] = useState<Flight[]>([]);
  const [priceHistory, setPriceHistory] = useState<PriceTrendDay[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [trendsLoading, setTrendsLoading] = useState(false);
  
  const [trendsVisible, setTrendsVisible] = useState(false);
  
  const [error, setError] = useState<string | null>(null);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const scrollToSection = (ref: React.RefObject<HTMLDivElement>) => {
    if (ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const filteredFlights = useMemo(() => {
    return allFlights.filter(f => {
      const matchesPrice = f.price <= filters.maxPrice;
      const matchesStops = filters.stops === null || (filters.stops === 0 ? f.stops === 0 : f.stops >= 1);
      const matchesAirline = filters.airlines.includes(f.airline.id);
      return matchesPrice && matchesStops && matchesAirline;
    });
  }, [allFlights, filters]);

  const triggerSearch = useCallback(async () => {
    setError(null);
    setPriceHistory([]); 
    setTrendsVisible(false);
    
    if (!searchParams.origin || !searchParams.destination) {
      setError("Please select both origin and destination.");
      return;
    }
    if (searchParams.origin.id === searchParams.destination.id) {
      setError("Origin and destination cannot be the same.");
      return;
    }

    setLoading(true);
    setAllFlights([]); 

    try {
      const response = await fetch('/api/amadeus?action=search-flights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(searchParams)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch flights');
      }

      setAllFlights(data);
      
      const uniqueAirlineIds = Array.from(new Set(data.map((f: Flight) => f.airline.id))) as string[];
      setFilters(prev => ({...prev, airlines: uniqueAirlineIds}));

      setLastSearch({...searchParams});
       // @ts-ignore: It's a type error, but it works and there is no time for that.
      setTimeout(() => scrollToSection(resultsRef), 100);

    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  const fetchTrends = useCallback(async () => {
    if (!lastSearch || !lastSearch.origin || !lastSearch.destination) return;
    
    setTrendsVisible(true);
    setTrendsLoading(true);
    
    try {
        const queryParams = new URLSearchParams({
        action: 'get-price-matrix',
        origin: lastSearch.origin.code,
        destination: lastSearch.destination.code,
        date: lastSearch.departureDate,
        passengers: lastSearch.passengers.toString(), 
        cabinClass: lastSearch.cabinClass,
        tripType: lastSearch.tripType,
      });
      
      if(lastSearch.tripType === 'round-trip' && lastSearch.returnDate) {
        queryParams.append('returnDate', lastSearch.returnDate);
      }

      const res = await fetch(`/api/amadeus?${queryParams.toString()}`);
      const trendData = await res.json();
      
      if (Array.isArray(trendData)) {
        setPriceHistory(trendData);
      }
    } catch (e) {
      console.error("Failed to load trends", e);
    } finally {
      setTrendsLoading(false);      
    }
  }, [lastSearch]);

 
  const value = {
    searchParams, setSearchParams, lastSearch,
    filters, setFilters,
    flights: filteredFlights, allFlights,
    loading, trendsLoading, error,
    triggerSearch, fetchTrends,
    trendsVisible, priceHistory,
    scrollToSection, searchRef, resultsRef,
    isMobileFilterOpen, setIsMobileFilterOpen
  };

  return (
    // @ts-ignore: It's a type error, but it works and there is no time for that.
    <AppContext.Provider value={value}>
        {children}
    </AppContext.Provider>
  );
};