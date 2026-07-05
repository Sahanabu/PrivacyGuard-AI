const { generateWithGemini } = require('./gemini.service');
const { generateWithOpenAI } = require('./openai.service');
const { anonymize } = require('../privacy/anonymizer');
const { verifyConsent } = require('../privacy/consentVerifier');
const { calculateRisk } = require('../privacy/riskAnalyzer');
const { detectPII } = require('../privacy/piiDetector');
const AIRequest = require('../../models/AIRequest');

const SYSTEM_PROMPT = `You are PrivacyGuard AI Assistant. You help users understand data privacy, GDPR, DPDP Act compliance, and safe AI usage. 
Never reveal actual PII. Provide actionable privacy recommendations. Be concise and professional.`;

const generateAIResponse = async (provider, prompt) => {
  if (provider === 'openai') {
    return generateWithOpenAI(prompt, SYSTEM_PROMPT);
  }
  return generateWithGemini(prompt, SYSTEM_PROMPT);
};

const processAIGateway = async (userId, prompt, scanId = null) => {
  const piiInPrompt = detectPII(prompt);
  const dataTypes = [...new Set(piiInPrompt.map((p) => p.type))];
  const consent = await verifyConsent(userId, dataTypes);

  const encryptedCount = piiInPrompt.filter(
    (p) => p.classification === 'highly_confidential'
  ).length;
  const encryptionRate = piiInPrompt.length
    ? Math.round((encryptedCount / piiInPrompt.length) * 100)
    : 100;

  const { riskScore, riskLevel } = calculateRisk({
    sensitiveCount: piiInPrompt.length,
    consentCoverage: consent.coverage,
    encryptionRate,
    classification: piiInPrompt.some((p) => p.classification === 'highly_confidential')
      ? 'highly_confidential'
      : 'internal',
  });

  const aiRequest = new AIRequest({
    userId,
    scanId,
    provider: process.env.AI_PROVIDER || 'gemini',
    originalPrompt: prompt,
    consentVerified: consent.verified,
    riskScore,
    riskLevel,
    piiRemoved: 0,
  });

  if (riskLevel === 'critical' && !consent.verified) {
    aiRequest.status = 'blocked';
    aiRequest.blockedReason = 'Critical risk: missing consent for sensitive data';
    await aiRequest.save();
    return {
      blocked: true,
      reason: aiRequest.blockedReason,
      request: aiRequest,
    };
  }

  const sanitizedPrompt = piiInPrompt.length ? anonymize(prompt, piiInPrompt) : prompt;
  aiRequest.sanitizedPrompt = sanitizedPrompt;
  aiRequest.piiRemoved = piiInPrompt.length;
  aiRequest.status = 'approved';

  const response = await generateAIResponse(aiRequest.provider, sanitizedPrompt);
  aiRequest.response = response;
  aiRequest.status = 'completed';
  await aiRequest.save();

  return {
    blocked: false,
    response,
    sanitizedPrompt,
    piiRemoved: piiInPrompt.length,
    riskLevel,
    request: aiRequest,
  };
};

const getPrivacyRecommendations = async (scanData) => {
  const prompt = `Analyze this privacy scan summary and provide 5 specific recommendations:
- Sensitive items found: ${scanData.sensitiveCount}
- Classification: ${scanData.classification}
- Risk level: ${scanData.riskLevel}
- Privacy score: ${scanData.privacyScore}
Types detected: ${scanData.types?.join(', ') || 'none'}

Provide numbered recommendations for encryption, anonymization, compliance, and AI safety.`;

  return generateAIResponse(process.env.AI_PROVIDER || 'gemini', prompt);
};

module.exports = { processAIGateway, getPrivacyRecommendations, generateAIResponse };
