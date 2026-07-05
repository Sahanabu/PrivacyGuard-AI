import api from '@/lib/axios';
import { Scan, UploadedFile } from '@/types/scan';

export const scannerService = {
  scanText: (text: string) =>
    api.post<{ success: boolean; data: Scan }>('/scanner/text', { text }),

  uploadFile: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post<{ success: boolean; data: { scan: Scan; file: UploadedFile } }>(
      '/scanner/upload',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
  },

  getScans: () => api.get<{ success: boolean; data: Scan[] }>('/scanner'),

  getScanById: (id: string) =>
    api.get<{ success: boolean; data: Scan }>(`/scanner/${id}`),

  getRecommendations: (id: string) =>
    api.get<{ success: boolean; data: { recommendations: string; scan: Scan } }>(
      `/scanner/${id}/recommendations`
    ),

  getFiles: () => api.get<{ success: boolean; data: UploadedFile[] }>('/scanner/files'),
};
