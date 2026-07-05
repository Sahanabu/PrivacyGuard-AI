const generateReport = (type, data) => {
  const timestamp = new Date().toISOString();
  return {
    title: `${type.charAt(0).toUpperCase() + type.slice(1)} Report`,
    generatedAt: timestamp,
    type,
    summary: data.summary || {},
    details: data.details || data,
    metadata: {
      version: '1.0',
      generator: 'PrivacyGuard AI',
    },
  };
};

const exportToCSV = (rows, headers) => {
  const headerLine = headers.join(',');
  const dataLines = rows.map((row) =>
    headers.map((h) => `"${String(row[h] || '').replace(/"/g, '""')}"`).join(',')
  );
  return [headerLine, ...dataLines].join('\n');
};

module.exports = { generateReport, exportToCSV };
