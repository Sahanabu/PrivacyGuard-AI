export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin' | 'compliance_officer';
  organization?: string;
  avatar?: string;
  isActive: boolean;
  mfaEnabled: boolean;
  preferences?: {
    theme: 'light' | 'dark' | 'system';
    language: string;
    notifications: boolean;
  };
  lastLogin?: string;
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  data: { user: User; token: string };
  mfaRequired?: boolean;
}
