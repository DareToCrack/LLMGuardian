import apiClient from './client';

export const providerApi = {
  getProviders:  ()           => apiClient.get('/providers'),
  validateKey:   (data)       => apiClient.post('/providers/validate', data),
};
