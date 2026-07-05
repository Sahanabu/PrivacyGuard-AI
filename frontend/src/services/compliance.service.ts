import api from '@/lib/axios';
import { ComplianceReport } from '@/types/compliance';

export const complianceService = {
  check: (framework: string, scanId?: string) =>
    api.post<{ success: boolean; data: ComplianceReport }>('/compliance/check', {
      framework,
      scanId,
    }),

  checkAll: (scanId?: string) =>
    api.get<{ success: boolean; data: Record<string, ComplianceReport> }>(
      '/compliance/check-all',
      { params: { scanId } }
    ),

  getReports: (framework?: string) =>
    api.get<{ success: boolean; data: ComplianceReport[] }>('/compliance/reports', {
      params: { framework },
    }),

  getReportById: (id: string) =>
    api.get<{ success: boolean; data: ComplianceReport }>(`/compliance/reports/${id}`),
};
