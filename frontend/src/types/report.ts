export interface AuditLog {
  _id: string;
  userId: { _id: string; name: string; email: string } | string;
  action: string;
  resource: string;
  resourceId: string;
  details: Record<string, unknown>;
  ipAddress: string;
  status: 'success' | 'failure' | 'warning';
  createdAt: string;
}

export interface RiskReport {
  totalScans: number;
  highRiskScans: number;
  blockedAIRequests: number;
  totalAIRequests: number;
  complianceIssues: number;
  avgPrivacyScore: number;
  avgComplianceScore: number;
  activeConsents: number;
  totalSensitiveFields: number;
  trend: Array<{ label: string; score: number | null; scans: number }>;
  riskDistribution: Array<{ level: string; count: number }>;
  piiBreakdown: Record<string, number>;
  predictions: string[];
}

export interface ReportPreview {
  type: string;
  title: string;
  generatedAt: string;
  summary: {
    avgPrivacyScore: number;
    avgComplianceScore: number;
    riskLevel: string;
    totalScans: number;
    totalSensitiveFields: number;
    activeConsents: number;
    totalAIRequests: number;
    blockedAIRequests: number;
  };
  recommendations: string[];
  executiveSummary: string[];
}

export interface GeneratedReport {
  _id: string;
  type: string;
  title: string;
  createdAt: string;
  preview?: ReportPreview;
}

export interface PrivacyScores {
  privacyScore: number;
  aiTrustScore: number;
  complianceScore: number;
  riskLevel: string;
  sensitiveDataCount: number;
  consentCoverage: number;
  encryptionStatus: number;
  aiRequestCount: number;
}

export interface DashboardData {
  scores: PrivacyScores;
  recentScans: Array<{
    _id: string;
    classification: string;
    privacyScore: number;
    riskLevel: string;
    sensitiveItems: Array<{ type: string; value: string; maskedValue?: string }>;
    recommendations: string[];
    originalText: string;
    anonymizedText: string;
    createdAt: string;
  }>;
  recentAIRequests: Array<{
    _id: string;
    status: string;
    riskLevel: string;
    piiRemoved: number;
    provider: string;
    consentVerified: boolean;
    blockedReason: string;
    createdAt: string;
  }>;
  activeConsents: number;
  activityTrend: Array<{ _id: string; count: number }>;
  riskDistribution: Array<{ _id: string; count: number }>;
  aiBlocked: number;
  aiProtected: number;
  detectedPiiTypes: Array<{ type: string; count: number }>;
  complianceStatus: Array<{ _id: string; status: string; score: number }>;
  latestScan: DashboardData['recentScans'][0] | null;
  recommendations: string[];
  privacyIssues: Array<{ issue: string; reason: string; weight: number }>;
  piiConfidence: Record<string, number>;
  orgStats: { totalUsers: number; totalScans: number; highRiskScans: number; complianceScore: number };
  alerts: Array<{ type: 'danger' | 'warning' | 'info'; message: string }>;
  scoreFormula: { sensitiveFields: number; encryption: number; consent: number; compliance: number };
}
