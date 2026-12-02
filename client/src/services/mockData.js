// Simulated provider data for development and Phase 1 prototype.
// All fares here are SIMULATED and clearly tagged as such.
// Production will replace this with live provider adapters.

import {
  PROVIDERS,
  RIDE_TYPES,
  CURRENCY,
} from '../utils/constants';

// Base fare multipliers per ride type (in NPR)
const BASE_FARE = {
  [RIDE_TYPES.BIKE]: 50,
  [RIDE_TYPES.CAR]: 150,
};

const PER_KM = {
  [RIDE_TYPES.BIKE]: 25,
  [RIDE_TYPES.CAR]: 45,
};

const PER_MIN = {
  [RIDE_TYPES.BIKE]: 3,
  [RIDE_TYPES.CAR]: 6,
};

// Provider-specific coefficients so each provider quotes differently
const PROVIDER_COEFFICIENTS = {
  [PROVIDERS.PATHAO]: { base: 1.0, perKm: 1.0, perMin: 1.0, pickupMin: 5 },
  [PROVIDERS.YANGO]: { base: 1.1, perKm: 0.95, perMin: 0.9, pickupMin: 7 },
  [PROVIDERS.UBER]: { base: 1.25, perKm: 1.1, perMin: 1.05, pickupMin: 8 },
  [PROVIDERS.INDRIVE]: { base: 0.9, perKm: 0.9, perMin: 0.85, pickupMin: 6 },
  [PROVIDERS.SIMULATED]: { base: 1.0, perKm: 1.0, perMin: 1.0, pickupMin: 5 },
};

// Generate realistic Kathmandu locations
export const KATHMANDU_LOCATIONS = [
  { name: 'Thamel', lat: 27.7146, lng: 85.3156 },
  { name: 'Durbar Marg', lat: 27.7114, lng: 85.3231 },
  { name: 'Patan Durbar Square', lat: 27.6725, lng: 85.3272 },
  { name: 'Boudhanath Stupa', lat: 27.7206, lng: 85.3574 },
  { name: 'Swayambhunath', lat: 27.7239, lng: 85.2867 },
  { name: 'Pashupatinath Temple', lat: 27.7102, lng: 85.3504 },
  { name: 'Balaju', lat: 27.7303, lng: 85.3011 },
  { name: 'New Baneshwor', lat: 27.6967, lng: 85.3470 },
  { name: 'Koteshwor', lat: 27.6840, lng: 85.3582 },
  { name: 'Jawalakhel', lat: 27.6794, lng: 85.3194 },
  { name: 'Lazimpat', lat: 27.7136, lng: 85.3297 },
  { name: 'Tripureshwor', lat: 27.7008, lng: 85.3154 },
];

/**
 * Calculate haversine distance between two lat/lng points in km
 */
const haversineDistance = (lat1, lng1, lat2, lng2) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Generate simulated fare quotes for a given route and ride type.
 * Returns normalized fare quote objects.
 */
export const generateSimulatedQuotes = (pickup, destination, rideType) => {
  const distance = haversineDistance(
    pickup.lat,
    pickup.lng,
    destination.lat,
    destination.lng
  );

  // Minimum distance so short trips still have a fare
  const effectiveDistance = Math.max(distance, 0.5);
  const durationMinutes = effectiveDistance * 3 + 5; // rough: 3 min/km + 5 min buffer

  const quotes = Object.values(PROVIDERS).map((provider) => {
    const coeff = PROVIDER_COEFFICIENTS[provider];
    const base = BASE_FARE[rideType] * coeff.base;
    const kmCharge = effectiveDistance * PER_KM[rideType] * coeff.perKm;
    const timeCharge = durationMinutes * PER_MIN[rideType] * coeff.perMin;

    const fareAmount = Math.round(base + kmCharge + timeCharge);
    const isSimulated = provider !== PROVIDERS.SIMULATED || true; // all simulated in Phase 1

    return {
      provider,
      providerRideType: rideType === RIDE_TYPES.BIKE ? 'Bike' : 'Car',
      fareAmount,
      currency: CURRENCY,
      estimatedPickupTime: coeff.pickupMin + Math.floor(Math.random() * 3),
      estimatedDuration: Math.round(durationMinutes),
      estimatedDistance: Math.round(effectiveDistance * 10) / 10,
      isSimulated: true,
      distance,
    };
  });

  // Sort by fare ascending
  quotes.sort((a, b) => a.fareAmount - b.fareAmount);

  const cheapest = quotes[0];

  return {
    quotes,
    cheapest,
    distance,
    durationMinutes: Math.round(durationMinutes),
  };
};

/**
 * Generate a realistic address string from a Kathmandu location
 */
export const formatLocationLabel = (location) => {
  return `${location.name}, Kathmandu`;
};