import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject JWT authentication tokens
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },
  register: async (details) => {
    const response = await api.post('/auth/register', details);
    return response.data;
  },
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },
};

export const userAPI = {
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },
  updateProfile: async (profileData) => {
    const response = await api.put('/users/profile', profileData);
    return response.data;
  },
  uploadResume: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/users/profile/resume', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export const opportunityAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/opportunities', { params });
    return response.data;
  },
  getSaved: async () => {
    const response = await api.get('/opportunities/saved');
    return response.data;
  },
  getById: async (id) => {
    const response = await api.get(`/opportunities/${id}`);
    return response.data;
  },
  bookmark: async (id) => {
    const response = await api.post(`/opportunities/${id}/bookmark`);
    return response.data;
  },
  unbookmark: async (id) => {
    const response = await api.delete(`/opportunities/${id}/bookmark`);
    return response.data;
  },
  getBookmarkStatus: async (id) => {
    const response = await api.get(`/opportunities/${id}/bookmark-status`);
    return response.data;
  },
  apply: async (id, status = 'Applied') => {
    const response = await api.post(`/opportunities/${id}/apply?status=${status}`);
    return response.data;
  },
  getApplyStatus: async (id) => {
    const response = await api.get(`/opportunities/${id}/apply-status`);
    return response.data;
  },
};

export const applicationAPI = {
  getTracker: async () => {
    const response = await api.get('/applications');
    return response.data;
  },
  updateStatus: async (oppId, status) => {
    const response = await api.post(`/applications/${oppId}`, { status });
    return response.data;
  },
};

export const recommendationAPI = {
  getRecommendations: async () => {
    const response = await api.get('/recommendations');
    return response.data;
  },
  recalculate: async () => {
    const response = await api.post('/recommendations/recalculate');
    return response.data;
  },
  getGapAnalysis: async (oppId) => {
    const response = await api.get(`/recommendations/${oppId}/gap-analysis`);
    return response.data;
  },
};

export const adminAPI = {
  addOpportunity: async (opportunity) => {
    const response = await api.post('/admin/opportunities', opportunity);
    return response.data;
  },
  editOpportunity: async (id, opportunity) => {
    const response = await api.put(`/admin/opportunities/${id}`, opportunity);
    return response.data;
  },
  deleteOpportunity: async (id) => {
    const response = await api.delete(`/admin/opportunities/${id}`);
    return response.data;
  },
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },
};

export default api;
