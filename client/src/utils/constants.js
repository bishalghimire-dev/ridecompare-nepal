export const PROVIDERS = {
  PATHAO: 'pathao',
  YANGO: 'yango',
  UBER: 'uber',
  INDRIVE: 'indrive',
  SIMULATED: 'simulated',
};

export const PROVIDER_LABELS = {
  [PROVIDERS.PATHAO]: 'Pathao',
  [PROVIDERS.YANGO]: 'Yango',
  [PROVIDERS.UBER]: 'Uber',
  [PROVIDERS.INDRIVE]: 'inDrive',
  [PROVIDERS.SIMULATED]: 'Simulated',
};

export const PROVIDER_COLORS = {
  [PROVIDERS.PATHAO]: {
    bg: 'bg-blue-50',
    border: 'border-blue-100',
    text: 'text-blue-700',
    dot: 'bg-blue-500',
  },
  [PROVIDERS.YANGO]: {
    bg: 'bg-purple-50',
    border: 'border-purple-100',
    text: 'text-purple-700',
    dot: 'bg-purple-500',
  },
  [PROVIDERS.UBER]: {
    bg: 'bg-black-50',
    border: 'border-black-100',
    text: 'text-gray-800',
    dot: 'bg-black',
  },
  [PROVIDERS.INDRIVE]: {
    bg: 'bg-green-50',
    border: 'border-green-100',
    text: 'text-green-700',
    dot: 'bg-green-500',
  },
  [PROVIDERS.SIMULATED]: {
    bg: 'bg-amber-50',
    border: 'border-amber-100',
    text: 'text-amber-700',
    dot: 'bg-amber-500',
  },
};

export const RIDE_TYPES = {
  BIKE: 'bike',
  CAR: 'car',
};

export const RIDE_TYPE_LABELS = {
  [RIDE_TYPES.BIKE]: 'Bike',
  [RIDE_TYPES.CAR]: 'Car',
};

export const RIDE_TYPE_ICONS = {
  [RIDE_TYPES.BIKE]: 'bike',
  [RIDE_TYPES.CAR]: 'car',
};

export const CURRENCY = 'NPR';

export const APP_NAME = 'RideCompare';
export const APP_TAGLINE = 'Compare ride fares across Kathmandu Valley';

export const ROUTES = {
  HOME: '/',
  COMPARISON: '/compare',
  HISTORY: '/history',
  PROFILE: '/profile',
};

export const API_ENDPOINTS = {
  COMPARE: '/api/compare',
  HISTORY: '/api/history',
  AUTH_VERIFY: '/api/auth/verify',
};

export const STORAGE_KEYS = {
  LAST_PICKUP: 'ridecompare_last_pickup',
  LAST_DESTINATION: 'ridecompare_last_destination',
  LAST_RIDE_TYPE: 'ridecompare_last_ride_type',
};