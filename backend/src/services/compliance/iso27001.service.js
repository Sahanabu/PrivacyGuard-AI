const ISO_CHECKS = [
  { id: 'a5_policies', category: 'Information Security Policies', description: 'Documented and approved security policies exist', weight: 10, severity: 'medium', recommendation: 'Create and approve an Information Security Policy document covering data classification, access, and incident response.' },
  { id: 'a8_asset', category: 'Asset Management', description: 'Information assets identified and classified', weight: 15, severity: 'medium', recommendation: 'Maintain an asset inventory. Classify data as Public, Internal, Confidential, or Highly Confidential.' },
  { id: 'a9_access', category: 'Access Control', description: 'Role-based access control (RBAC) implemented', weight: 15, severity: 'high', recommendation: 'Enforce least-privilege RBAC. Review access rights quarterly and revoke on role change.' },
  { id: 'a10_crypto', category: 'Cryptography', description: 'Encryption for sensitive data at rest and in transit', weight: 15, severity: 'high', recommendation: 'Apply AES-256 for data at rest and TLS 1.2+ for data in transit. Manage encryption keys securely.' },
  { id: 'a12_operations', category: 'Operations Security', description: 'Logging, monitoring, and audit trails in place', weight: 10, severity: 'medium', recommendation: 'Enable comprehensive audit logging. Monitor logs for anomalies and retain for at least 12 months.' },
  { id: 'a14_transfer', category: 'Information Transfer', description: 'Secure data transfer protocols and agreements', weight: 10, severity: 'medium', recommendation: 'Use encrypted channels for all data transfers. Establish data transfer agreements with third parties.' },
  { id: 'a16_incident', category: 'Incident Management', description: 'Security incident response plan documented', weight: 10, severity: 'high', recommendation: 'Define an incident response plan with roles, escalation paths, and breach notification procedures.' },
  { id: 'a18_compliance', category: 'Regulatory Compliance', description: 'Legal and regulatory requirements identified and met', weight: 15, severity: 'high', recommendation: 'Map all applicable regulations (GDPR, DPDP, HIPAA). Conduct annual compliance reviews.' },
];

const checkISO27001 = (context) => {
  const findings = [];
  const controls = [];
  let score = 0;

  ISO_CHECKS.forEach((check) => {
    let passed = false;
    switch (check.id) {
      case 'a8_asset': passed = context.hasClassification; break;
      case 'a9_access': passed = context.hasRBAC; break;
      case 'a10_crypto': passed = context.encryptionRate >= 75; break;
      case 'a12_operations': passed = context.hasAuditLogs; break;
      default: passed = context.encryptionRate >= 50 && context.consentCoverage >= 50;
    }

    if (passed) score += check.weight;
    controls.push({ ...check, passed });
    if (!passed) findings.push({ category: check.category, severity: check.severity, description: `${check.description} — control gap`, recommendation: check.recommendation });
  });

  return { framework: 'iso27001', score: Math.min(100, score), status: score >= 80 ? 'compliant' : score >= 50 ? 'partial' : 'non_compliant', findings, controls };
};

module.exports = { checkISO27001, ISO_CHECKS };
