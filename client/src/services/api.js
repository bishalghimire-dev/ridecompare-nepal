import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Attach Firebase ID token to every request if authenticated.
 * Called from AuthContext after sign-in.
 */
export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common['Authorization'];
  }
};

/**
 * Compare fares across providers.
 * @param {Object} payload { pickup: {lat, lng, address}, destination: {lat, lng, address}, rideType: 'bike'|'car' }
 * @returns {Promise<{quotes, cheapest, comparisonId, timestamp}>}
 */
export const compareFares = async (payload) => {
  const { data } = await api.post('/compare', payload);
  return data;
};

/**
 * Get authenticated user's comparison history.
 * @returns {Promise<{history: Array}>}
 */
export const getHistory = async () => {
  const { data } = await api.get('/history');
  return data;
};

/**
 * Verify Firebase ID token with backend and sync user record.
 * @param {string} idToken
 * @returns {Promise<{user: Object}>}
 */
export const verifyFirebaseToken = async (idToken) => {
  const { data } = await api.post('/auth/verify', null, {
    headers: { Authorization: `Bearer ${idToken}` },
  });
  return data;
};

/**
 * Get current authenticated user.
 * @returns {Promise<{user: Object}>}
 */
export const getCurrentUser = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};

export default api;
