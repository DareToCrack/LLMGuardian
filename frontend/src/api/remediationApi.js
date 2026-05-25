import apiClient from './client';

export const remediationApi = {
  getLibrary:      ()         => apiClient.get('/remediation/library'),
  getByCategory:   (category) => apiClient.get(`/remediation/category/${category}`),
  getForFinding:   (id)       => apiClient.get(`/remediation/finding/${id}`),
  getForScan:      (scanId)   => apiClient.get(`/remediation/scan/${scanId}`),
};
