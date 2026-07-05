import api from '@/lib/axios';

export interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  read: boolean;
  createdAt: string;
}

export const notificationService = {
  getAll: () =>
    api.get<{ success: boolean; data: Notification[]; unreadCount: number }>('/notifications'),

  markAsRead: (id: string) =>
    api.put<{ success: boolean; data: Notification }>(`/notifications/${id}/read`),

  markAllAsRead: () =>
    api.put<{ success: boolean; message: string }>('/notifications/read-all'),
};
