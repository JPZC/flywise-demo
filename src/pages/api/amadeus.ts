import type { NextApiRequest, NextApiResponse } from 'next';
import Amadeus from 'amadeus';
import { 
    amadeus, 
    getFromCache, 
    saveToCache, 
    loadAirports, 
    processFlightOffers, 
    delay 
} from '@/lib/amadeus';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { action } = req.query;

  try {
    if (action === 'search-location') {
      const { keyword } = req.query;
      if (!keyword || typeof keyword !== 'string') return res.status(400).json({ error: 'Keyword required' });

      const response = await amadeus.referenceData.locations.get({
        keyword: keyword,
        subType: Amadeus.location.city, 
        'page[limit]': 10
      });

      const locations = response.data.map((loc: any) => ({
        id: loc.id,
        city: loc.address.cityName,
        country: loc.address.countryName,
        code: loc.iataCode,
      }));

      return res.status(200).json(locations);
    }

    if (action === 'search-flights') {
      const params = req.body;
      
      const cacheKey = `FLIGHTS_${JSON.stringify({
        o: params.origin.code,
        d: params.destination.code,
        date: params.departureDate,
        ret: params.tripType === 'round-trip' ? params.returnDate : 'na',
        pax: params.passengers,
        cab: params.cabinClass
      })}`;

      const cachedData = getFromCache(cacheKey);
      if (cachedData) {
        return res.status(200).json(cachedData);
      }

      const airportMap = loadAirports();
      const cabinMap: Record<string, string> = {
        'economy': 'ECONOMY',
        'premium-economy': 'PREMIUM_ECONOMY',
        'business': 'BUSINESS',
        'first': 'FIRST'
      };
      const selectedCabin = cabinMap[params.cabinClass] || 'ECONOMY';

      const travelers = [];
      for (let i = 0; i < params.passengers; i++) {
        travelers.push({ id: (i + 1).toString(), travelerType: "ADULT", fareOptions: ["STANDARD"] });
      }

      const originDestinations = [];
      if (params.tripType === 'round-trip') {
        originDestinations.push({
          id: "1",
          originLocationCode: params.origin.code,
          destinationLocationCode: params.destination.code,
          departureDateTimeRange: { date: params.departureDate }
        });
        originDestinations.push({
          id: "2",
          originLocationCode: params.destination.code,
          destinationLocationCode: params.origin.code,
          departureDateTimeRange: { date: params.returnDate }
        });
      } else {
          originDestinations.push({
          id: "1",
          originLocationCode: params.origin.code,
          destinationLocationCode: params.destination.code,
          departureDateTimeRange: { date: params.departureDate }
        });
      }

      const response = await amadeus.shopping.flightOffersSearch.post({
        currencyCode: "USD",
        originDestinations,
        travelers,
        sources: ["GDS"],
        searchCriteria: {
          maxFlightOffers: 20,
          flightFilters: {
            cabinRestrictions: [{ cabin: selectedCabin, coverage: "MOST_SEGMENTS", originDestinationIds: ["1"] }]
          }
        }
      });

      const simplifiedFlights = processFlightOffers(response.data, response.result.dictionaries, airportMap);
      saveToCache(cacheKey, simplifiedFlights);

      return res.status(200).json(simplifiedFlights);
    }

    if (action === 'get-price-matrix') {
      const { origin, destination, date, passengers, cabinClass, tripType, returnDate } = req.query;

      if (!origin || !destination || !date) {
        return res.status(400).json({ error: 'Origin, Destination and Date required' });
      }

      const datesToCheck: any[] = [];
      const startDate = new Date(date as string);
      let tripDurationMs = 0;

      if (tripType === 'round-trip' && returnDate) {
        const d1 = new Date(date as string);
        const d2 = new Date(returnDate as string);
        tripDurationMs = d2.getTime() - d1.getTime();
      }

      let loopCount = 3;
      if (tripType === 'round-trip' && returnDate) {
         const d1 = new Date(date as string);
         const d2 = new Date(returnDate as string);
         const diffTime = Math.abs(d2.getTime() - d1.getTime());
         const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
         loopCount = Math.min(4, diffDays + 1); 
      }

      for (let i = 0; i < loopCount; i++) {
        const nextDepDate = new Date(startDate);
        nextDepDate.setDate(startDate.getDate() + i);
        
        const dateObj: any = {
           departure: nextDepDate.toISOString().split('T')[0],
           return: null
        };

        if (tripType === 'round-trip' && returnDate) {
            const nextRetDate = new Date(nextDepDate.getTime() + tripDurationMs);
            dateObj.return = nextRetDate.toISOString().split('T')[0];
        }
        datesToCheck.push(dateObj);
      }

      const results: any[] = [];
      const toFetch: any[] = [];
      const airportMap = loadAirports();

      datesToCheck.forEach(dateObj => {
        const matrixKey = `MATRIX_FULL_${JSON.stringify({
           o: origin, d: destination, dep: dateObj.departure, ret: dateObj.return, 
           pax: passengers, cab: cabinClass
        })}`;

        const cachedVal = getFromCache(matrixKey);
        if (cachedVal) {
          results.push(cachedVal);
        } else {
          toFetch.push({ ...dateObj, key: matrixKey });
        }
      });

      if (toFetch.length > 0) {
        const cabinMap: Record<string, string> = {
          'economy': 'ECONOMY', 'premium-economy': 'PREMIUM_ECONOMY', 'business': 'BUSINESS', 'first': 'FIRST'
        };
        const selectedCabin = cabinMap[(cabinClass as string)] || 'ECONOMY';
        const pax = (passengers as string) || "1";

        const fetchPromises = toFetch.map(async (item, index) => {
           await delay(index * 250); 
           try {
             const query: any = {
               originLocationCode: origin as string,
               destinationLocationCode: destination as string,
               departureDate: item.departure,
               adults: pax,
               travelClass: selectedCabin,
               max: "20",
               currencyCode: "USD"
             };

             if (tripType === 'round-trip' && item.return) {
                query.returnDate = item.return;
             }

             const res = await amadeus.shopping.flightOffersSearch.get(query);
             let resultData;

             if (res.data && res.data.length > 0) {
               const flights = processFlightOffers(res.data, res.result.dictionaries, airportMap);
               resultData = {
                 date: item.departure,
                 flights: flights, 
                 currency: res.data[0].price.currency,
                 source: 'live'
               };
             } else {
               resultData = { date: item.departure, flights: [], currency: 'USD', source: 'live' };
             }

             saveToCache(item.key, { ...resultData, source: 'cache' });
             return resultData;

           } catch (err) {
             console.error(`Error fetching date ${item.departure}`, err);
             return { date: item.departure, flights: [], currency: 'USD', source: 'error' };
           }
        });

        const fetchedResults = await Promise.all(fetchPromises);
        results.push(...fetchedResults);
      }

      const sortedResults = results.sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime());

      return res.status(200).json(sortedResults);
    }

    return res.status(400).json({ error: 'Invalid action' });

  } catch (error: any) {
    console.error("Global API Error:", error);
    return res.status(500).json({ error: error.message });
  }
}