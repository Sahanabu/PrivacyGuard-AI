const Consent = require('../../models/Consent');

const verifyConsent = async (userId, dataTypes = []) => {
  const activeConsents = await Consent.find({
    userId,
    status: 'active',
    $or: [{ expiresAt: { $gt: new Date() } }, { expiresAt: null }],
  });

  if (!activeConsents.length) {
    return {
      verified: false,
      reason: 'No active consent records found',
      coverage: 0,
      missingTypes: dataTypes,
    };
  }

  const consentedTypes = new Set();
  let aiProcessingAllowed = false;

  activeConsents.forEach((consent) => {
    consent.dataTypes.forEach((t) => consentedTypes.add(t));
    if (consent.aiProcessing) aiProcessingAllowed = true;
  });

  if (consentedTypes.has('all')) {
    return { verified: true, aiProcessingAllowed, coverage: 100, missingTypes: [] };
  }

  const missingTypes = dataTypes.filter((t) => !consentedTypes.has(t));
  const coverage = dataTypes.length
    ? Math.round(((dataTypes.length - missingTypes.length) / dataTypes.length) * 100)
    : 100;

  return {
    verified: missingTypes.length === 0,
    aiProcessingAllowed,
    coverage,
    missingTypes,
    reason: missingTypes.length ? `Missing consent for: ${missingTypes.join(', ')}` : null,
  };
};

module.exports = { verifyConsent };
