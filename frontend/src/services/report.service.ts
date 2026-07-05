import api from '@/lib/axios';
import { DashboardData, AuditLog } from '@/types/report';

export const reportService = {
  getDashboard: () =>
    api.get<{ success: boolean; data: DashboardData }>('/chatbot/dashboard'),

  getAuditLogs: (params?: { page?: number; action?: string; status?: string }) =>
    api.get<{ success: boolean; data: AuditLog[]; pagination: { page: number; total: number; pages: number } }>(
      '/reports/audit',
      { params }
    ),

  generatePrivacyReport: (type: string, filters?: Record<string, unknown>) =>
    api.post<{ success: boolean; data: unknown }>('/reports/privacy', { type, filters }),


  getReports: () =>
    api.get<{ success: boolean; data: unknown[] }>('/reports/privacy'),

  getRiskReport: () =>
    api.get<{ success: boolean; data: unknown }>('/reports/risk'),

  exportAuditCSV: () =>
    api.get('/reports/audit/export', { responseType: 'blob' }),

  exportPrivacyPDF: (params?: Record<string, unknown>) =>
    api.get('/reports/privacy/pdf', { responseType: 'blob', params }),

};
