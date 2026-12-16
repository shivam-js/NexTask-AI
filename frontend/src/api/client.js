import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('nextask_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('nextask_token');
      localStorage.removeItem('nextask_user');
    }
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export const authApi = {
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
  deleteAccount: () => apiClient.delete('/auth/me').then((r) => r.data),
};

export const taskApi = {
  list: (params) => apiClient.get('/tasks', { params }).then((r) => r.data),
  stats: () => apiClient.get('/tasks/stats').then((r) => r.data),
  create: (payload) => apiClient.post('/tasks', payload).then((r) => r.data),
  update: (id, payload) => apiClient.patch(`/tasks/${id}`, payload).then((r) => r.data),
  remove: (id) => apiClient.delete(`/tasks/${id}`).then((r) => r.data),
};

export const aiApi = {
  generateDescription: (payload) =>
    apiClient.post('/ai/generate-description', payload).then((r) => r.data),
  breakdown: (payload) =>
    apiClient.post('/ai/breakdown', payload).then((r) => r.data),
  suggestions: () => apiClient.get('/ai/suggestions').then((r) => r.data),
};
