const crypto = require('crypto');
const { maskValue } = require('./piiDetector');

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'default-32-char-key-change-me!!';
const ALGORITHM = 'aes-256-cbc';

const encrypt = (text) => {
  const iv = crypto.randomBytes(16);
  const key = crypto.scryptSync(ENCRYPTION_KEY, 'salt', 32);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`;
};

const anonymize = (text, sensitiveItems) => {
  let result = text;
  const sorted = [...sensitiveItems].sort((a, b) => b.position.start - a.position.start);

  for (const item of sorted) {
    const replacement =
      item.classification === 'highly_confidential'
        ? `[ENCRYPTED:${encrypt(item.value).slice(0, 16)}...]`
        : item.maskedValue || maskValue(item.type, item.value);

    result =
      result.slice(0, item.position.start) +
      replacement +
      result.slice(item.position.end);
  }

  return result;
};

const generatePseudonym = (type, index) => {
  const prefixes = {
    name: 'Person',
    email: 'user',
    phone: 'phone',
    address: 'Address',
  };
  return `${prefixes[type] || 'Data'}_${String(index + 1).padStart(3, '0')}`;
};

const fullAnonymize = (text, sensitiveItems) => {
  let result = text;
  const typeCounts = {};

  const sorted = [...sensitiveItems].sort((a, b) => b.position.start - a.position.start);

  for (const item of sorted) {
    typeCounts[item.type] = (typeCounts[item.type] || 0);
    const replacement = generatePseudonym(item.type, typeCounts[item.type]);
    typeCounts[item.type]++;

    result =
      result.slice(0, item.position.start) +
      replacement +
      result.slice(item.position.end);
  }

  return result;
};

module.exports = { anonymize, fullAnonymize, encrypt };
