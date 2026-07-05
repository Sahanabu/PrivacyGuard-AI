export interface SensitiveItem {
  type: string;
  value: string;
  maskedValue: string;
  position: { start: number; end: number };
  confidence: number;
  classification: string;
}

export interface Scan {
  _id: string;
  userId: string;
  fileId?: string;
  originalText: string;
  anonymizedText: string;
  sensitiveItems: SensitiveItem[];
  classification: string;
  privacyScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  recommendations: string[];
  status: string;
  createdAt: string;
}

export interface UploadedFile {
  _id: string;
  originalName: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  status: string;
  createdAt: string;
}
