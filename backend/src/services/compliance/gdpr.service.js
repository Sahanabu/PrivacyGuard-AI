const GDPR_CHECKS = [
  { id: 'lawful_basis', category: 'Lawful Basis', description: 'Valid lawful basis for processing personal data', weight: 15, severity: 'high', recommendation: 'Document a lawful basis (consent, contract, legal obligation) for every data processing activity.' },
  { id: 'consent', category: 'Consent Management', description: 'Explicit, informed consent obtained before processing', weight: 20, severity: 'critical', recommendation: 'Implement granular consent capture. Ensure consent is freely given, specific, and withdrawable.' },
  { id: 'data_minimization', category: 'Data Minimization', description: 'Only necessary data is collected and processed', weight: 15, severity: 'medium', recommendation: 'Audit collected fields and remove any data not strictly required for the stated purpose.' },
  { id: 'purpose_limitation', category: 'Purpose Limitation', description: 'Data used only for stated purposes', weight: 10, severity: 'medium', recommendation: 'Restrict data use to the original purpose. Obtain fresh consent for new purposes.' },
  { id: 'storage_limitation', category: 'Data Retention', description: 'Data retention policies defined and enforced', weight: 10, severity: 'high', recommendation: 'Define retention periods per data type. Auto-delete or anonymize data after the period expires.' },
  { id: 'integrity', category: 'Encryption & Security', description: 'Appropriate encryption and security measures applied', weight: 15, severity: 'high', recommendation: 'Encrypt all PII at rest (AES-256) and in transit (TLS 1.2+). Apply field-level encryption for Aadhaar, PAN, bank details.' },
  { id: 'rights', category: 'Data Subject Rights', description: 'Mechanisms for access, rectification, and erasure', weight: 10, severity: 'medium', recommendation: 'Build self-service portals for data access requests, corrections, and right-to-erasure within 30 days.' },
  { id: 'dpia', category: 'DPIA', description: 'Data Protection Impact Assessment conducted for high-risk processing', weight: 5, severity: 'low', recommendation: 'Conduct a DPIA before processing sensitive data at scale or using AI on personal data.' },
];

const checkGDPR = (context) => {
  const findings = [];
  const controls = [];
  let score = 0;

  GDPR_CHECKS.forEach((check) => {
    let passed = false;
    switch (check.id) {
      case 'consent': passed = context.consentCoverage >= 80; break;
      case 'data_minimization': passed = context.sensitiveCount <= 10; break;
      case 'integrity': passed = context.encryptionRate >= 70; break;
      case 'storage_limitation': passed = context.hasRetentionPolicy; break;
      default: passed = context.consentCoverage >= 50 && context.encryptionRate >= 50;
    }

    if (passed) score += check.weight;
    controls.push({ ...check, passed });
    if (!passed) findings.push({ category: check.category, severity: check.severity, description: `${check.description} — requirement not met`, recommendation: check.recommendation });
  });

  return { framework: 'gdpr', score: Math.min(100, score), status: score >= 80 ? 'compliant' : score >= 50 ? 'partial' : 'non_compliant', findings, controls };
};

module.exports = { checkGDPR, GDPR_CHECKS };
