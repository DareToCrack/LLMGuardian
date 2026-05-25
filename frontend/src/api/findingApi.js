import apiClient from './client';

export const findingApi = {
  getFindings: (params) => apiClient.get('/findings', { params }),
  getFindingById: (id) => apiClient.get(`/findings/${id}`),
  updateStatus: (id, data) => apiClient.patch(`/findings/${id}/status`, data),
};
