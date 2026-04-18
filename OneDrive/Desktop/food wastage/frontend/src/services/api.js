import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Restaurant APIs
export const restaurantAPI = {
  register: (data) => apiClient.post('/restaurants', data),
  getAll: (limit = 100, offset = 0) => apiClient.get(`/restaurants?limit=${limit}&offset=${offset}`),
  getById: (id) => apiClient.get(`/restaurants/${id}`),
  getStats: (id) => apiClient.get(`/restaurants/${id}/stats`),
  getFoods: (id) => apiClient.get(`/restaurants/${id}/foods`),
  update: (id, data) => apiClient.put(`/restaurants/${id}`, data),
  nearby: (lat, lng, maxDistance = 50) => apiClient.get(`/restaurants/nearby/${lat}/${lng}?maxDistance=${maxDistance}`),
};

// NGO APIs
export const ngoAPI = {
  register: (data) => apiClient.post('/ngos', data),
  getAll: (limit = 100, offset = 0) => apiClient.get(`/ngos?limit=${limit}&offset=${offset}`),
  getActive: (limit = 100, offset = 0) => apiClient.get(`/ngos/active?limit=${limit}&offset=${offset}`),
  getById: (id) => apiClient.get(`/ngos/${id}`),
  getStats: (id) => apiClient.get(`/ngos/${id}/stats`),
  checkCapacity: (id, quantity) => apiClient.get(`/ngos/${id}/capacity/${quantity}`),
  update: (id, data) => apiClient.put(`/ngos/${id}`, data),
  nearby: (lat, lng, maxDistance = 50) => apiClient.get(`/ngos/nearby/${lat}/${lng}?maxDistance=${maxDistance}`),
};

// Food Listing APIs
export const foodAPI = {
  create: (data) => apiClient.post('/foods', data),
  getAll: (limit = 100, offset = 0) => apiClient.get(`/foods?limit=${limit}&offset=${offset}`),
  getById: (id) => apiClient.get(`/foods/${id}`),
  getActive: (limit = 100, offset = 0) => apiClient.get(`/foods?limit=${limit}&offset=${offset}`),
  search: (params) => apiClient.get('/foods/search', { params }),
  getUrgent: (hours = 2) => apiClient.get(`/foods/urgent?hours=${hours}`),
  getByCategory: (category) => apiClient.get(`/foods/category/${category}`),
  getAvailability: () => apiClient.get('/foods/stats/availability'),
  update: (id, data) => apiClient.put(`/foods/${id}`, data),
};

// Donation APIs
export const donationAPI = {
  create: (foodListingId) => apiClient.post('/donations', { foodListingId }),
  getAll: (status = 'created', limit = 100, offset = 0) => 
    apiClient.get(`/donations?status=${status}&limit=${limit}&offset=${offset}`),
  getById: (id) => apiClient.get(`/donations/${id}`),
  getByRestaurant: (restaurantId) => apiClient.get(`/donations/restaurant/${restaurantId}`),
  getByNGO: (ngoId) => apiClient.get(`/donations/ngo/${ngoId}`),
  updateStatus: (id, status) => apiClient.put(`/donations/${id}/status`, { status }),
  addFeedback: (id, feedback) => apiClient.post(`/donations/${id}/feedback`, feedback),
  cancel: (id, reason) => apiClient.delete(`/donations/${id}`, { data: { reason } }),
  getStats: () => apiClient.get('/donations/stats'),
};

// Route APIs
export const routeAPI = {
  optimize: (donations, algorithm = 'greedy', constraints = {}) =>
    apiClient.post('/routes/optimize', { donations, algorithm, constraints }),
  optimizePending: (algorithm = 'greedy', constraints = {}) =>
    apiClient.post('/routes/optimize-pending', { algorithm, constraints }),
  getAll: (limit = 100, offset = 0) => apiClient.get(`/routes?limit=${limit}&offset=${offset}`),
  getById: (id) => apiClient.get(`/routes/${id}`),
  getByStatus: (status) => apiClient.get(`/routes/status/${status}`),
  getByDriver: (driverId) => apiClient.get(`/routes/driver/${driverId}`),
  updateStatus: (id, status) => apiClient.put(`/routes/${id}/status`, { status }),
  assignDriver: (id, driverId, vehicleType) =>
    apiClient.put(`/routes/${id}/assign`, { driverId, vehicleType }),
  start: (id) => apiClient.put(`/routes/${id}/start`),
  complete: (id, actualDuration) => apiClient.put(`/routes/${id}/complete`, { actualDuration }),
  getEfficiency: (id) => apiClient.get(`/routes/${id}/efficiency`),
  getStats: (dateRange) => apiClient.get('/routes/stats', { params: { dateRange } }),
};

// Dashboard APIs
export const dashboardAPI = {
  getOverview: () => apiClient.get('/dashboard/overview'),
  getImpact: () => apiClient.get('/dashboard/impact'),
  getTopRestaurants: (limit = 10) => apiClient.get(`/dashboard/top-restaurants?limit=${limit}`),
  getTopNGOs: (limit = 10) => apiClient.get(`/dashboard/top-ngos?limit=${limit}`),
  getActivity: (limit = 20) => apiClient.get(`/dashboard/activity?limit=${limit}`),
  getEfficiency: () => apiClient.get('/dashboard/efficiency'),
  getDailyStats: (days = 30) => apiClient.get(`/dashboard/daily-stats?days=${days}`),
};

export default apiClient;
