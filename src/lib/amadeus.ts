import Amadeus from 'amadeus';
import fs from 'fs';
import path from 'path';

// Note: This file should only be imported in API routes

export const amadeus = new Amadeus({
  clientId: process.env.AMADEUS_CLIENT_ID,
  clientSecret: process.env.AMADEUS_CLIENT_SECRET,
});

export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Caching Logic
interface CacheEntry {
  data: any;
  timestamp: number;
}
const globalCache: Record<string, CacheEntry> = {};
const CACHE_TTL = 1000 * 60 * 30; // 30 Minutes

export const getFromCache = (key: string): any | null => {
  const entry = globalCache[key];
  if (!entry) return null;
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    delete globalCache[key]; 
    return null;
  }
  return entry.data;
};

export const saveToCache = (key: string, data: any) => {
  globalCache[key] = { data, timestamp: Date.now() };
};

// Airport Data
interface AirportData {
  code: string;
  name: string;
}
let airportCache: Record<string, string> | null = null;

export const loadAirports = (): Record<string, string> => {
  if (airportCache) return airportCache;
  try {
    const filePath = path.join(process.cwd(), 'src/pages/api/static/airports.json');
    if (!fs.existsSync(filePath)) return {};
    
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const data: AirportData[] = JSON.parse(fileContents);
    airportCache = data.reduce((acc: Record<string, string>, curr) => {
      acc[curr.code] = curr.name;
      return acc;
    }, {});
    return airportCache;
  } catch (error) {
    console.warn("Could not load local airport DB, using codes only.");
    return {}; 
  }
};

export const processFlightOffers = (offers: any[], dictionaries: any, airportMap: Record<string, string>) => {
  return offers.map((offer: any) => {
    const firstItinerary = offer.itineraries[0]; 
    const firstSegment = firstItinerary.segments[0];
    const lastSegment = firstItinerary.segments[firstItinerary.segments.length - 1];
    const carrierCode = offer.validatingAirlineCodes[0];
    const originCode = firstSegment.departure.iataCode;
    const destCode = lastSegment.arrival.iataCode;
    
    return {
      id: offer.id,
      airline: {
        id: carrierCode,
        name: dictionaries.carriers?.[carrierCode] || carrierCode,
      },
      departureTime: firstSegment.departure.at,
      arrivalTime: lastSegment.arrival.at,
      origin: {
        city: firstSegment.departure.iataCode,
        code: firstSegment.departure.iataCode,
        country: "", 
        id: firstSegment.departure.iataCode,
        airportName: airportMap[originCode] || `${originCode} Airport`
      },
      destination: {
        city: lastSegment.arrival.iataCode,
        code: lastSegment.arrival.iataCode,
        country: "",
        id: lastSegment.arrival.iataCode,
        airportName: airportMap[destCode] || `${destCode} Airport`
      },
      price: parseFloat(offer.price.total),
      stops: firstItinerary.segments.length - 1,
      duration: firstItinerary.duration.replace("PT", "").toLowerCase(), 
      cabinClass: offer.travelerPricings[0].fareDetailsBySegment[0].cabin.toLowerCase()
    };
  });
};