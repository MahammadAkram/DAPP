import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add a request interceptor to include the JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const checkOverlap = async (coordinates, parcelId = null) => {
  try {
    const response = await api.post('/api/check-overlap', {
      coordinates,
      parcelId
    });
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message);
    }
    throw error;
  }
};

export const storeParcel = async (parcelData) => {
  try {
    const response = await api.post('/api/parcels', parcelData);
    return response.data;
  } catch (error) {
    console.error('Error storing parcel:', error);
    throw error;
  }
};

export const searchParcels = async (query) => {
  try {
    const response = await api.get(`/api/search?q=${encodeURIComponent(query)}`);
    return response.data;
  } catch (error) {
    console.error('Error searching parcels:', error);
    throw error;
  }
};

export const getParcelById = async (parcelId) => {
  try {
    const response = await api.get(`/api/parcels/${parcelId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching parcel:', error);
    throw error;
  }
};

export const getAllParcels = async () => {
  try {
    const response = await api.get('/api/parcels');
    return response.data;
  } catch (error) {
    console.error('Error fetching all parcels:', error);
    throw error;
  }
};

export const healthCheck = async () => {
  try {
    const response = await api.get('/api/health');
    return response.data;
  } catch (error) {
    console.error('Backend health check failed:', error);
    return { status: 'error', message: 'Backend unavailable' };
  }
};

export default api;
