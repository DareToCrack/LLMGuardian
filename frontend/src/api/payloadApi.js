import apiClient from './client';

export const payloadApi = {
  getPayloads: (params) => apiClient.get('/payloads', { params }),
  getLibrary: (category) =>
    apiClient.get('/payloads/library', { params: category ? { category } : {} }),
  getPayloadById: (id) => apiClient.get(`/payloads/${id}`),
  createPayload: (payload) => apiClient.post('/payloads', payload),
};
