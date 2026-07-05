const DPDP_CHECKS = [
  { id: 'notice', category: 'Notice', description: 'Clear notice provided before data collection', weight: 15, severity: 'high', recommendation: 'Display a clear, plain-language notice before collecting any personal data, stating purpose and data types.' },
  { id: 'consent', category: 'Consent', description: 'Free, specific, informed, and unambiguous consent obtained', weight: 20, severity: 'critical', recommendation: 'Implement DPDP-compliant consent: free, specific, informed, and unambiguous. Maintain consent receipts.' },
  { id: 'purpose', category: 'Purpose Limitation', description: 'Data used only for specified lawful purpose', weight: 15, severity: 'high', recommendation: 'Restrict processing strictly to the declared purpose. Re-consent required for any new use.' },
  { id: 'data_fiduciary', category: 'Data Fiduciary Duties', description: 'Reasonable security safeguards implemented', weight: 15, severity: 'high', recommendation: 'Implement AES-256 encryption, access controls, and regular security audits as a Data Fiduciary.' },
  { id: 'retention', category: 'Data Retention', description: 'Data deleted when purpose is fulfilled', weight: 10, severity: 'medium', recommendation: 'Define and enforce retention schedules. Auto-delete personal data once the processing purpose is complete.' },
  { id: 'rights', category: 'Data Principal Rights', description: 'Right to access, correction, and erasure enabled', weight: 15, severity: 'medium', recommendation: 'Provide mechanisms for data principals to access, correct, and erase their data within mandated timelines.' },
  { id: 'children', category: 'Children Data Protection', description: 'Verifiable parental consent for minors under 18', weight: 5, severity: 'critical', recommendation: 'Implement age verification and parental consent workflows before processing data of minors.' },
  { id: 'cross_border', category: 'Cross-border Transfer', description: 'Transfers only to government-permitted countries', weight: 5, severity: 'medium', recommendation: 'Restrict cross-border data transfers to countries notified by the Indian government under DPDP Act.' },
];

const checkDPDP = (context) => {
  const findings = [];
  const controls = [];
  let score = 0;

  DPDP_CHECKS.forEach((check) => {
    let passed = false;
    switch (check.id) {
      case 'consent': passed = context.consentCoverage >= 90; break;
      case 'data_fiduciary': passed = context.encryptionRate >= 80; break;
      case 'retention': passed = context.hasRetentionPolicy; break;
      default: passed = context.consentCoverage >= 60;
    }

    if (passed) score += check.weight;
    controls.push({ ...check, passed });
    if (!passed) findings.push({ category: check.category, severity: check.severity, description: `${check.description} — gap identified`, recommendation: check.recommendation });
  });

  return { framework: 'dpdp', score: Math.min(100, score), status: score >= 80 ? 'compliant' : score >= 50 ? 'partial' : 'non_compliant', findings, controls };
};

module.exports = { checkDPDP, DPDP_CHECKS };
