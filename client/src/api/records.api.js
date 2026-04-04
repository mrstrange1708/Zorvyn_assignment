import { api } from '../lib/axios';

export const recordsApi = {
  getRecords: async (params = {}) => {
    // Allows query params: page, limit, type, category
    const response = await api.get('/records', { params });
    return response.data;
  },

  createRecord: async (data) => {
    const response = await api.post('/records', data);
    return response.data;
  },

  updateRecord: async (id, data) => {
    const response = await api.patch(`/records/${id}`, data);
    return response.data;
  },

  deleteRecord: async (id) => {
    const response = await api.delete(`/records/${id}`);
    return response.data;
  }
};
