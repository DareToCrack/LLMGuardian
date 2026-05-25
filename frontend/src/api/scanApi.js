import apiClient from './client';

export const scanApi = {
  startScan: (payload) => apiClient.post('/scan/start', payload),
  getHistory: (params) => apiClient.get('/scan/history', { params }),
  getScanById: (id) => apiClient.get(`/scan/${id}`),
  deleteScan: (id) => apiClient.delete(`/scan/${id}`),
  getStats: () => apiClient.get('/scan/stats'),
};
