import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Firebase ID token to every request (when authenticated)
api.interceptors.request.use((config) => {
  // In Phase 1 this is a no-op; Phase 5 adds Firebase auth
  return config;
});

export const compareFares = async (params) => {
  const response = await api.post('/compare', params);
  return response.data;
};

export const getHistory = async (params) => {
  const response = await api.get('/history', { params });
  return response.data;
};

export const verifyAuth = async (idToken) => {
  const response = await api.post('/auth/verify', { idToken });
  return response.data;
};

export default api;