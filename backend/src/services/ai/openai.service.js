const OpenAI = require('openai');

let openai = null;

const getOpenAIClient = () => {
  if (!openai && process.env.OPENAI_API_KEY) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
};

const generateWithOpenAI = async (prompt, systemMessage = '') => {
  const client = getOpenAIClient();
  if (!client) {
    const { getFallbackResponse } = require('./gemini.service');
    return getFallbackResponse(prompt);
  }

  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemMessage || 'You are PrivacyGuard AI, a privacy expert.' },
        { role: 'user', content: prompt },
      ],
      max_tokens: 1000,
    });
    return response.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API error:', error.message);
    const { getFallbackResponse } = require('./gemini.service');
    return getFallbackResponse(prompt);
  }
};

module.exports = { generateWithOpenAI };
