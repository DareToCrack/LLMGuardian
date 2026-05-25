import apiClient from './client';

export const reportApi = {
  getReports: (params) => apiClient.get('/reports', { params }),
  getReportById: (id) => apiClient.get(`/reports/${id}`),
  generateReport: (data) => apiClient.post('/reports/generate', data),
};
