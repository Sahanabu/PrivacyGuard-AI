import api from '@/lib/axios';
import { AuthResponse } from '@/types/user';
import { User } from '@/types/user';

export const authService = {
  register: (data: { name: string; email: string; password: string; organization?: string }) =>
    api.post<AuthResponse>('/auth/register', data),

  login: (data: { email: string; password: string; mfaToken?: string }) =>
    api.post<AuthResponse>('/auth/login', data),

  getMe: () => api.get<{ success: boolean; data: User }>('/auth/me'),

  updateProfile: (data: Partial<User>) =>
    api.put<{ success: boolean; data: User }>('/auth/profile', data),

  setupMFA: () => api.post<{ success: boolean; data: { secret: string; qrCode: string } }>('/auth/mfa/setup'),

  enableMFA: (token: string) =>
    api.post<{ success: boolean; message: string }>('/auth/mfa/enable', { token }),
};
