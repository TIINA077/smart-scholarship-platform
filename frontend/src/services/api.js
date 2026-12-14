import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getStoredToken = () =>
  localStorage.getItem('ss_token') || sessionStorage.getItem('ss_token');

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/login') && !currentPath.includes('/admin/login')) {
        localStorage.removeItem('ss_token');
        localStorage.removeItem('ss_user');
        sessionStorage.removeItem('ss_token');
        sessionStorage.removeItem('ss_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  setupAdmin: (data) => api.post('/auth/setup-admin', data),
};

export const scholarshipAPI = {
  getAll: (params) => api.get('/scholarships', { params }),
  getStats: () => api.get('/scholarships/stats'),
  getById: (id) => api.get(`/scholarships/${id}`),
  create: (data) => api.post('/scholarships', data),
  update: (id, data) => api.put(`/scholarships/${id}`, data),
  remove: (id) => api.delete(`/scholarships/${id}`),
};

export const studentAPI = {
  getProfile: () => api.get('/students/profile'),
  updateProfile: (data) => api.put('/students/profile', data),
  getSaved: () => api.get('/students/saved'),
  toggleSaved: (scholarshipId) => api.post(`/students/saved/${scholarshipId}`),
  getAllStudents: (params) => api.get('/students', { params }),
  toggleStudentStatus: (id) => api.patch(`/students/${id}/status`),
};

export const applicationAPI = {
  submit: (formData) =>
    api.post('/applications', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getMine: () => api.get('/applications/my'),
  getAll: (params) => api.get('/applications', { params }),
  getById: (id) => api.get(`/applications/${id}`),
  updateStatus: (id, data) => api.put(`/applications/${id}/status`, data),
  downloadDocument: (applicationId, filename) =>
    api.get(`/applications/${applicationId}/documents/${encodeURIComponent(filename)}`, {
      responseType: 'blob',
    }),
};

export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  broadcast: (data) => api.post('/notifications/broadcast', data),
};

export const categoryAPI = {
  getAll: (params) => api.get('/categories', { params }),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  remove: (id) => api.delete(`/categories/${id}`),
};

export const adminAPI = {
  getAnalytics: () => api.get('/admin/analytics'),
  getReport: (params) => api.get('/admin/reports', { params }),
  downloadCsvReport: (type) =>
    api.get('/admin/reports', { params: { type, format: 'csv' }, responseType: 'blob' }),
  getSentNotifications: () => api.get('/admin/notifications'),
};

export const contactAPI = {
  submit: (data) => api.post('/contact', data),
  getAll: () => api.get('/contact'),
};

export default api;
