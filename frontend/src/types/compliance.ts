export interface ComplianceFinding {
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  recommendation: string;
  resolved?: boolean;
}

export interface ComplianceControl {
  id: string;
  category: string;
  description: string;
  weight: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  recommendation: string;
  passed: boolean;
}

export interface AIGovernanceControl {
  id: string;
  description: string;
  recommendation: string;
  passed: boolean;
}

export interface AIGovernanceResult {
  controls: AIGovernanceControl[];
  passed: number;
  total: number;
}

export interface ComplianceReport {
  _id: string;
  id?: string;
  framework: 'gdpr' | 'dpdp' | 'iso27001' | 'hipaa';
  score: number;
  status: 'compliant' | 'partial' | 'non_compliant';
  findings: ComplianceFinding[];
  controls?: ComplianceControl[];
  aiGovernance?: AIGovernanceResult;
  report?: string;
  createdAt: string;
}
