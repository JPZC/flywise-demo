export type FlightType = 'one-way' | 'round-trip'; 
export type CabinClass = 'economy' | 'premium-economy' | 'business' | 'first';

export interface Location {
  id: string;
  city: string;
  country: string;
  code: string; 
  airportName?: string;
}

export interface Airline {
  id: string;
  name: string;
}

export interface Flight {
  id: string;
  airline: Airline;
  departureTime: string; 
  arrivalTime: string;
  origin: Location;
  destination: Location;
  price: number;
  stops: number;
  duration: string;
  cabinClass: CabinClass;
}

export interface SearchState {
  tripType: FlightType;
  origin: Location | null;
  destination: Location | null;
  departureDate: string;
  returnDate: string;
  passengers: number;
  cabinClass: CabinClass;
}

export interface FilterState {
  maxPrice: number;
  stops: number | null; 
  airlines: string[]; 
}

export interface PriceTrendDay {
  date: string;
  flights: Flight[]; 
  currency: string;
  source?: 'cache' | 'live';
}