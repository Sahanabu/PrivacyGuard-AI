const PII_PATTERNS = {
  email: {
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
    classification: 'confidential',
  },
  phone: {
    regex: /(?:\+91[\s-]?)?[6-9]\d{9}\b|(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g,
    classification: 'confidential',
  },
  aadhaar: {
    regex: /\b[2-9]{1}[0-9]{3}\s?[0-9]{4}\s?[0-9]{4}\b/g,
    classification: 'highly_confidential',
  },
  pan: {
    regex: /\b[A-Z]{5}[0-9]{4}[A-Z]{1}\b/g,
    classification: 'highly_confidential',
  },
  passport: {
    regex: /\b[A-Z]{1,2}[0-9]{7,8}\b/g,
    classification: 'highly_confidential',
  },
  credit_card: {
    regex: /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
    classification: 'highly_confidential',
  },
  bank_account: {
    regex: /\b\d{9,18}\b/g,
    classification: 'highly_confidential',
  },
  name: {
    regex: /\b(?:Mr\.|Mrs\.|Ms\.|Dr\.)?\s*[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+\b/g,
    classification: 'internal',
  },
  address: {
    regex: /\b\d{1,5}\s+[\w\s]+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Court|Ct|Circle|Cir|Way|Place|Pl)\b/gi,
    classification: 'confidential',
  },
};

const maskValue = (type, value) => {
  switch (type) {
    case 'email': {
      const [local, domain] = value.split('@');
      return `${local[0]}***@${domain}`;
    }
    case 'phone':
      return value.replace(/\d(?=\d{4})/g, '*');
    case 'aadhaar':
      return value.replace(/\d(?=\d{4})/g, 'X');
    case 'pan':
      return `${value.slice(0, 2)}****${value.slice(-1)}`;
    case 'credit_card':
      return `****-****-****-${value.replace(/\D/g, '').slice(-4)}`;
    case 'name': {
      const parts = value.trim().split(/\s+/);
      return parts.map((p) => p[0] + '***').join(' ');
    }
    default:
      return '*'.repeat(Math.min(value.length, 8));
  }
};

const detectPII = (text) => {
  const findings = [];
  const seen = new Set();

  for (const [type, config] of Object.entries(PII_PATTERNS)) {
    const regex = new RegExp(config.regex.source, config.regex.flags);
    let match;
    while ((match = regex.exec(text)) !== null) {
      const value = match[0];
      const key = `${type}:${value}`;
      if (seen.has(key)) continue;
      seen.add(key);

      findings.push({
        type,
        value,
        maskedValue: maskValue(type, value),
        position: { start: match.index, end: match.index + value.length },
        confidence: type === 'name' ? 0.7 : 0.95,
        classification: config.classification,
      });
    }
  }

  return findings;
};

module.exports = { detectPII, maskValue, PII_PATTERNS };
