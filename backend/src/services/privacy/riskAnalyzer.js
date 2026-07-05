const calculateRisk = ({
  sensitiveCount = 0,
  consentCoverage = 100,
  aiRequestCount = 0,
  encryptionRate = 0,
  complianceViolations = 0,
  classification = 'internal',
}) => {
  let score = 0;

  score += Math.min(sensitiveCount * 5, 40);

  if (consentCoverage < 50) score += 30;
  else if (consentCoverage < 80) score += 15;
  else if (consentCoverage < 100) score += 5;

  score += Math.min(aiRequestCount * 2, 15);

  if (encryptionRate < 50) score += 15;
  else if (encryptionRate < 80) score += 8;

  score += complianceViolations * 10;

  const classWeights = {
    public: 0,
    internal: 5,
    confidential: 15,
    highly_confidential: 25,
  };
  score += classWeights[classification] || 0;

  score = Math.min(100, Math.max(0, score));

  let riskLevel = 'low';
  if (score >= 75) riskLevel = 'critical';
  else if (score >= 50) riskLevel = 'high';
  else if (score >= 25) riskLevel = 'medium';

  return { riskScore: score, riskLevel };
};

const calculatePrivacyScore = (params) => {
  const { riskScore } = calculateRisk(params);
  const privacyScore = Math.max(0, 100 - riskScore);

  const aiTrustScore = Math.round(
    (params.consentCoverage * 0.4 +
      params.encryptionRate * 0.3 +
      (100 - Math.min(params.aiRequestCount * 3, 50)) * 0.3)
  );

  const complianceScore = Math.max(
    0,
    100 - params.complianceViolations * 15 - (params.consentCoverage < 100 ? 10 : 0)
  );

  return {
    privacyScore: Math.round(privacyScore),
    aiTrustScore: Math.min(100, aiTrustScore),
    complianceScore: Math.min(100, complianceScore),
    riskLevel: calculateRisk(params).riskLevel,
  };
};

const generateRecommendations = (params) => {
  const recommendations = [];

  if (params.sensitiveCount > 5) {
    recommendations.push('High volume of PII detected. Consider data minimization before AI processing.');
  }
  if (params.consentCoverage < 100) {
    recommendations.push('Obtain explicit consent for all data types before sharing with AI models.');
  }
  if (params.encryptionRate < 80) {
    recommendations.push('Encrypt highly confidential fields (Aadhaar, PAN, bank details) before storage.');
  }
  if (params.classification === 'highly_confidential') {
    recommendations.push('This data should NEVER reach external AI without full anonymization.');
  }
  if (params.aiRequestCount > 10) {
    recommendations.push('Frequent AI access detected. Implement rate limiting and access controls.');
  }
  if (!recommendations.length) {
    recommendations.push('Data privacy posture is good. Continue monitoring and periodic audits.');
  }

  return recommendations;
};

module.exports = { calculateRisk, calculatePrivacyScore, generateRecommendations };
