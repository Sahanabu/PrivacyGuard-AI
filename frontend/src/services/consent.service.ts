import api from '@/lib/axios';
import { Consent, ConsentHistoryItem } from '@/types/consent';

export const consentService = {
  grant: (data: {
    dataTypes: string[];
    purpose: string;
    aiProcessing?: boolean;
    dataRetention?: string;
    scope?: string;
  }) => api.post<{ success: boolean; data: Consent }>('/consent', data),

  getAll: (status?: string) =>
    api.get<{ success: boolean; data: Consent[] }>('/consent', { params: { status } }),

  getHistory: () =>
    api.get<{ success: boolean; data: ConsentHistoryItem[] }>('/consent/history'),

  withdraw: (id: string) =>
    api.post<{ success: boolean; data: Consent }>(`/consent/${id}/withdraw`),

  update: (id: string, data: Partial<Consent>) =>
    api.put<{ success: boolean; data: Consent }>(`/consent/${id}`, data),
};
