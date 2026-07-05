const { checkGDPR } = require('./gdpr.service');
const { checkDPDP } = require('./dpdp.service');
const { checkISO27001 } = require('./iso27001.service');
const { checkHIPAA } = require('./hipaa.service');

const AI_GOVERNANCE_CHECKS = [
  { id: 'ai_consent', description: 'Consent verified before AI processes personal data', recommendation: 'Enforce consent check in AI Safety Gateway before every AI request.' },
  { id: 'ai_anonymization', description: 'AI only processes anonymized/masked data', recommendation: 'Apply PII masking pipeline before sending data to any AI model.' },
  { id: 'ai_logging', description: 'All AI requests and responses are logged', recommendation: 'Log every AI interaction with user ID, timestamp, data types processed, and model used.' },
  { id: 'ai_explainability', description: 'AI decisions are explainable and auditable', recommendation: 'Attach reasoning or confidence scores to AI outputs. Store explanations in audit logs.' },
  { id: 'ai_provider_control', description: 'AI provider selection is user-controlled', recommendation: 'Allow users to choose which AI provider processes their data and record the choice in consent.' },
];

const checkAIGovernance = (context) => {
  const controls = [
    { ...AI_GOVERNANCE_CHECKS[0], passed: context.consentCoverage >= 80 },
    { ...AI_GOVERNANCE_CHECKS[1], passed: context.encryptionRate >= 70 },
    { ...AI_GOVERNANCE_CHECKS[2], passed: context.hasAuditLogs },
    { ...AI_GOVERNANCE_CHECKS[3], passed: false }, // explainability always flagged as improvement area
    { ...AI_GOVERNANCE_CHECKS[4], passed: context.consentCoverage >= 80 },
  ];
  const passed = controls.filter((c) => c.passed).length;
  return { controls, passed, total: controls.length };
};

const runComplianceCheck = (framework, context) => {
  const defaultContext = { consentCoverage: 0, sensitiveCount: 0, encryptionRate: 0, hasRetentionPolicy: false, hasClassification: false, hasRBAC: true, hasAuditLogs: true, ...context };
  const result = (() => {
    switch (framework) {
      case 'gdpr': return checkGDPR(defaultContext);
      case 'dpdp': return checkDPDP(defaultContext);
      case 'iso27001': return checkISO27001(defaultContext);
      case 'hipaa': return checkHIPAA(defaultContext);
      default: throw new Error(`Unknown framework: ${framework}`);
    }
  })();
  return { ...result, aiGovernance: checkAIGovernance(defaultContext) };
};

const runAllComplianceChecks = (context) => {
  const defaultContext = { consentCoverage: 0, sensitiveCount: 0, encryptionRate: 0, hasRetentionPolicy: false, hasClassification: false, hasRBAC: true, hasAuditLogs: true, ...context };
  const aiGovernance = checkAIGovernance(defaultContext);
  return {
    gdpr: { ...checkGDPR(defaultContext), aiGovernance },
    dpdp: { ...checkDPDP(defaultContext), aiGovernance },
    iso27001: { ...checkISO27001(defaultContext), aiGovernance },
    hipaa: { ...checkHIPAA(defaultContext), aiGovernance },
  };
};

module.exports = { runComplianceCheck, runAllComplianceChecks };
