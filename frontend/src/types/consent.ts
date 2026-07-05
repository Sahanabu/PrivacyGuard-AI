export interface Consent {
  _id: string;
  userId: string;
  dataTypes: string[];
  purpose: string;
  aiProcessing: boolean;
  aiProviders: string[];
  dataRetention: string;
  retentionPeriod: '24h' | '7d' | '30d' | '90d';
  dataSharing: boolean;
  processingLocation: 'cloud' | 'local' | 'org_server';
  policyAgreed: boolean;
  status: 'active' | 'withdrawn' | 'expired' | 'pending';
  scope: string;
  grantedAt: string;
  withdrawnAt?: string;
  expiresAt?: string;
  history: ConsentHistoryItem[];
  createdAt: string;
}

export interface ConsentHistoryItem {
  action: string;
  timestamp: string;
  details: string;
  consentId?: string;
  dataTypes?: string[];
  purpose?: string;
  currentStatus?: string;
}
