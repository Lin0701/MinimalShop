import axios from 'axios';

const API_BASE_URL = 'http://localhost:5016/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const productsApi = {
  getAll: (params?: any) => api.get('/products', { params }),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
};

export const fileAssetsApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/fileassets/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getById: (id: string) => api.get(`/fileassets/${id}`),
};

export const categoriesApi = {
  getAll: () => api.get('/categories'),
  create: (data: any) => api.post('/categories', data),
};

export const collectionsApi = {
  getAll: () => api.get('/collections'),
  create: (data: any) => api.post('/collections', data),
  update: (id: string, data: any) => api.put(`/collections/${id}`, data),
  delete: (id: string) => api.delete(`/collections/${id}`),
};

export const sizesApi = {
  getAll: () => api.get('/sizes'),
  create: (data: any) => api.post('/sizes', data),
  update: (id: string, data: any) => api.put(`/sizes/${id}`, data),
  delete: (id: string) => api.delete(`/sizes/${id}`),
};

export const colorsApi = {
  getAll: () => api.get('/colors'),
  create: (data: any) => api.post('/colors', data),
  update: (id: string, data: any) => api.put(`/colors/${id}`, data),
  delete: (id: string) => api.delete(`/colors/${id}`),
};

export const ordersApi = {
  getAll: (params?: any) => api.get('/orders', { params }),
  create: (data: any) => api.post('/orders', data),
  updateStatus: (id: string, data: any) => api.put(`/orders/${id}/status`, data),
  processReturn: (id: string, data: any) => api.post(`/orders/${id}/return`, data),
};

export const couponsApi = {
  getAll: (params?: any) => api.get('/coupons', { params }),
  create: (data: any) => api.post('/coupons', data),
};

export const inventoryApi = {
  getLogs: (params?: any) => api.get('/inventory/logs', { params }),
  adjustStock: (data: any) => api.post('/inventory/adjust', data),
};

export const announcementsApi = {
  getAll: (params?: any) => api.get('/announcements', { params }),
  create: (data: any) => api.post('/announcements', data),
  update: (id: string, data: any) => api.put(`/announcements/${id}`, data),
  delete: (id: string) => api.delete(`/announcements/${id}`),
};

export const siteSettingsApi = {
  get: () => api.get('/sitesettings'),
  update: (data: any) => api.post('/sitesettings', data),
};

export const usersApi = {
  getAll: (params?: any) => api.get('/users', { params }),
  update: (id: string, data: any) => api.put(`/users/${id}`, data),
  login: (data: any) => api.post('/users/login', data),
  register: (data: any) => api.post('/users/register', data),
  addAddress: (userId: string, data: any) => api.post(`/users/${userId}/addresses`, data),
  updateAddress: (userId: string, id: string, data: any) => api.put(`/users/${userId}/addresses/${id}`, data),
  deleteAddress: (id: string) => api.delete(`/users/addresses/${id}`),
  };


export const rolesApi = {
  getAll: () => api.get('/roles'),
};

export default api;
