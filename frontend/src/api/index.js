import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

export const auth = {
  login: (data) => api.post('/auth/login/', data),
  logout: () => api.post('/auth/logout/'),
  register: (data) => api.post('/auth/register/', data),
  me: () => api.get('/auth/me/'),
};

export const clients = {
  list: (params) => api.get('/clients/', { params }),
  get: (id) => api.get(`/clients/${id}/`),
  create: (data) => api.post('/clients/', data),
  update: (id, data) => api.patch(`/clients/${id}/`, data),
  delete: (id) => api.delete(`/clients/${id}/`),
};

export const calls = {
  list: (params) => api.get('/calls/', { params }),
  get: (id) => api.get(`/calls/${id}/`),
  create: (data) => api.post('/calls/', data),
  update: (id, data) => api.patch(`/calls/${id}/`, data),
  delete: (id) => api.delete(`/calls/${id}/`),
};

export const projects = {
  list: (params) => api.get('/projects/', { params }),
  get: (id) => api.get(`/projects/${id}/`),
  create: (data) => api.post('/projects/', data),
  update: (id, data) => api.patch(`/projects/${id}/`, data),
  delete: (id) => api.delete(`/projects/${id}/`),
};

export const payments = {
  list: (params) => api.get('/payments/', { params }),
  create: (data) => api.post('/payments/', data),
  update: (id, data) => api.patch(`/payments/${id}/`, data),
  delete: (id) => api.delete(`/payments/${id}/`),
};

export const tasks = {
  list: (params) => api.get('/tasks/', { params }),
  create: (data) => api.post('/tasks/', data),
  update: (id, data) => api.patch(`/tasks/${id}/`, data),
  delete: (id) => api.delete(`/tasks/${id}/`),
};

export const dashboard = {
  get: () => api.get('/dashboard/'),
};

export const coldcalls = {
  list: (params) => api.get('/coldcalls/', { params }),
  get: (id) => api.get(`/coldcalls/${id}/`),
  create: (data) => api.post('/coldcalls/', data),
  update: (id, data) => api.patch(`/coldcalls/${id}/`, data),
  delete: (id) => api.delete(`/coldcalls/${id}/`),
};

export const products = {
  list: (params) => api.get('/products/', { params }),
  get: (id) => api.get(`/products/${id}/`),
  create: (data) => api.post('/products/', data),
  update: (id, data) => api.patch(`/products/${id}/`, data),
  delete: (id) => api.delete(`/products/${id}/`),
};

export default api;