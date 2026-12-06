import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'planboard_token';
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT Bearer token to every outgoing REST request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Broadcast 401 session expiration events so AuthContext can clear stale tokens
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem(TOKEN_STORAGE_KEY)) {
      window.dispatchEvent(new CustomEvent('planboard:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (payload) => api.post('/auth/register', payload),
  me: () => api.get('/auth/me'),
};

export const projectsApi = {
  list: () => api.get('/projects'),
  create: (payload) => api.post('/projects', payload),
  remove: (id) => api.delete(`/projects/${id}`),
};

export const plansApi = {
  list: () => api.get('/plans'),
};

export const billingApi = {
  createCheckoutSession: () => api.post('/billing/create-checkout-session'),
  simulateUpgrade: (targetPlan) => api.post('/billing/dev-simulate-upgrade', { targetPlan }),
  cancelSubscription: () => api.post('/billing/cancel-subscription'),
  history: () => api.get('/billing/history'),
};

export const adminApi = {
  stats: () => api.get('/admin/stats'),
  users: () => api.get('/admin/users'),
  auditLogs: () => api.get('/admin/audit-logs'),
};

export const healthApi = {
  check: () => api.get('/health'),
};

export default api;
