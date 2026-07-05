import api from '@/lib/axios';

export const chatbotService = {
  chat: (message: string, scanId?: string) =>
    api.post<{
      success: boolean;
      blocked?: boolean;
      message?: string;
      data: {
        response: string;
        piiRemoved: number;
        riskLevel: string;
        sanitizedPrompt?: string;
      };
    }>('/chatbot/chat', { message, scanId }),
};

export const adminService = {
  getUsers: () => api.get<{ success: boolean; data: unknown[] }>('/admin/users'),
  updateUserRole: (id: string, role: string) =>
    api.put(`/admin/users/${id}/role`, { role }),
  toggleUserStatus: (id: string) => api.put(`/admin/users/${id}/toggle`),
  getStats: () => api.get<{ success: boolean; data: unknown }>('/admin/stats'),
  getAIRequests: () => api.get<{ success: boolean; data: unknown[] }>('/admin/ai-requests'),
  getAnalytics: () => api.get<{ success: boolean; data: unknown }>('/admin/analytics'),
};
