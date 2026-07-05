const HIPAA_CHECKS = [
  { id: 'privacy_rule', category: 'Privacy Rule', description: 'PHI use and disclosure policies documented', weight: 20, severity: 'high', recommendation: 'Document policies for all PHI use and disclosure scenarios. Train staff on Privacy Rule requirements.' },
  { id: 'security_rule', category: 'Security Rule', description: 'Administrative, physical, and technical safeguards in place', weight: 20, severity: 'critical', recommendation: 'Implement all three HIPAA safeguard categories: administrative policies, physical access controls, and technical encryption.' },
  { id: 'minimum_necessary', category: 'Minimum Necessary', description: 'Only minimum necessary PHI is accessed or disclosed', weight: 15, severity: 'medium', recommendation: 'Apply data minimization to PHI access. Restrict queries to only fields required for the specific task.' },
  { id: 'access_controls', category: 'Access Controls', description: 'Role-based access to PHI implemented', weight: 15, severity: 'high', recommendation: 'Enforce unique user IDs, automatic logoff, and role-based PHI access. Audit access logs regularly.' },
  { id: 'encryption', category: 'Encryption', description: 'PHI encrypted at rest and in transit', weight: 15, severity: 'high', recommendation: 'Encrypt all PHI using AES-256 at rest and TLS 1.2+ in transit. Encrypt backups and portable media.' },
  { id: 'audit_controls', category: 'Audit Controls', description: 'PHI access logging and monitoring active', weight: 10, severity: 'medium', recommendation: 'Log all PHI access, modifications, and disclosures. Review audit logs monthly for anomalies.' },
  { id: 'breach_notification', category: 'Breach Notification', description: 'Breach notification procedures documented and tested', weight: 5, severity: 'high', recommendation: 'Establish a breach response plan. Notify affected individuals within 60 days and HHS within required timelines.' },
];

const checkHIPAA = (context) => {
  const findings = [];
  const controls = [];
  let score = 0;

  HIPAA_CHECKS.forEach((check) => {
    let passed = false;
    switch (check.id) {
      case 'privacy_rule': passed = context.consentCoverage >= 80; break;
      case 'security_rule': passed = context.encryptionRate >= 75 && context.hasRBAC; break;
      case 'minimum_necessary': passed = context.sensitiveCount <= 15; break;
      case 'access_controls': passed = context.hasRBAC; break;
      case 'encryption': passed = context.encryptionRate >= 80; break;
      case 'audit_controls': passed = context.hasAuditLogs; break;
      case 'breach_notification': passed = context.hasRetentionPolicy && context.hasAuditLogs; break;
      default: passed = context.consentCoverage >= 50;
    }

    if (passed) score += check.weight;
    controls.push({ ...check, passed });
    if (!passed) findings.push({ category: check.category, severity: check.severity, description: `${check.description} — requirement not met`, recommendation: check.recommendation });
  });

  return { framework: 'hipaa', score: Math.min(100, score), status: score >= 80 ? 'compliant' : score >= 50 ? 'partial' : 'non_compliant', findings, controls };
};

module.exports = { checkHIPAA, HIPAA_CHECKS };
