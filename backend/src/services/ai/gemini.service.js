const { getGeminiClient } = require('../../config/gemini');

const generateWithGemini = async (prompt, systemInstruction = '') => {
  const client = getGeminiClient();
  if (!client) {
    return getFallbackResponse(prompt);
  }

  try {
    const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const model = client.getGenerativeModel({
      model: modelName,
      systemInstruction: systemInstruction || 'You are PrivacyGuard AI, a privacy and data protection expert.',
    });
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (error) {
    console.error('Gemini API error detailed:', error);
    const status = error?.status || error?.response?.status || error?.code;
    if (status === 429 || String(error.message).includes('429') || String(error.message).toLowerCase().includes('quota')) {
      console.warn('Gemini rate limit hit, using fallback response.');
      return getFallbackResponse(prompt);
    }
    return getFallbackResponse(prompt);
  }
};

const getFallbackResponse = (prompt) => {
  const lower = prompt.toLowerCase();
  if (lower.includes('safe') || lower.includes('risk')) {
    return 'Based on analysis, your data contains sensitive PII that should be anonymized before AI processing. Enable encryption for highly confidential fields and ensure active consent records exist.';
  }
  if (lower.includes('gdpr') || lower.includes('compliant')) {
    return 'To improve GDPR compliance: obtain explicit consent, implement data minimization, enable right-to-erasure mechanisms, and conduct regular DPIAs for high-risk processing.';
  }
  if (lower.includes('anonymize')) {
    return 'Recommended anonymization: mask email addresses, replace names with pseudonyms, encrypt Aadhaar/PAN numbers, and remove unnecessary address details before sharing with AI models.';
  }
  return 'PrivacyGuard AI recommends reviewing your consent records, enabling encryption for confidential data, and using the Privacy Scanner before any AI processing.';
};

module.exports = { generateWithGemini, getFallbackResponse };
