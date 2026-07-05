const classifyData = (sensitiveItems, textLength) => {
  if (!sensitiveItems.length) return 'public';

  const counts = {
    highly_confidential: 0,
    confidential: 0,
    internal: 0,
  };

  sensitiveItems.forEach((item) => {
    counts[item.classification] = (counts[item.classification] || 0) + 1;
  });

  if (counts.highly_confidential >= 2) return 'highly_confidential';
  if (counts.highly_confidential >= 1 || counts.confidential >= 3) return 'confidential';
  if (counts.confidential >= 1 || counts.internal >= 2) return 'internal';

  const density = sensitiveItems.length / Math.max(textLength / 100, 1);
  if (density > 5) return 'highly_confidential';
  if (density > 2) return 'confidential';
  if (density > 0.5) return 'internal';

  return 'public';
};

const getClassificationLabel = (level) => {
  const labels = {
    public: 'Public',
    internal: 'Internal',
    confidential: 'Confidential',
    highly_confidential: 'Highly Confidential',
  };
  return labels[level] || level;
};

const getClassificationColor = (level) => {
  const colors = {
    public: '#22c55e',
    internal: '#3b82f6',
    confidential: '#f59e0b',
    highly_confidential: '#ef4444',
  };
  return colors[level] || '#6b7280';
};

module.exports = { classifyData, getClassificationLabel, getClassificationColor };
