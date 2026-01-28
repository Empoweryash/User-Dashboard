import axios from 'axios';

const baseURL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000/api';
const API = axios.create({ baseURL });
export const DEFAULT_COUNTRY_ID = Number(process.env.REACT_APP_DEFAULT_COUNTRY_ID) || 1;
export const DEFAULT_COUNTRY_NAME = process.env.REACT_APP_DEFAULT_COUNTRY_NAME || 'India';

// Add interceptor to include auth token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Backend routes (server/app.js + server/routes/userRoutes.js):
// POST /api/users/register -> register
// POST /api/users/login    -> login
export const loginUser = (data) => API.post('/users/login', data);
export const registerUser = (data) => API.post('/users/register', data);
export const forgotPassword = (data) => API.post('/users/forgot-password', data);
export const resetPasswordWithToken = (data) => API.post('/users/reset-password-token', data);
export const getUsers = (token) => API.get('/users', { headers: { Authorization: `Bearer ${token}` } });
export const getUser = (id, token) => API.get(`/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
export const updateUser = (id, data, token) => API.put(`/users/${id}`, data, { headers: { Authorization: `Bearer ${token}` } });
export const deleteUser = (id, token) => API.delete(`/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
export const resetPassword = (id, data, token) => API.post(`/users/reset-password/${id}`, data, { headers: { Authorization: `Bearer ${token}` } });

// Location APIs - includes country/state/city endpoints
export const getCountries = () => API.get('/locations/countries');
export const getStates = (countryId) => {
  if (countryId === undefined || countryId === null) return API.get('/locations/states');
  return API.get(`/locations/states/${countryId}`);
};
export const getCities = (stateId) => API.get(`/locations/cities/${stateId}`);
export const getAllCities = () => API.get('/locations/all-cities');
export const getGenders = () => API.get('/locations/genders');
export const getSortOptions = () => API.get('/locations/sort-options');
export const bulkCreateUsers = (users) => API.post('/users/bulk', users);
