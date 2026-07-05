const fs = require('fs');
const { parse } = require('csv-parse/sync');

const parseCSV = (filePath) => {
  const content = fs.readFileSync(filePath, 'utf-8');
  const records = parse(content, { columns: true, skip_empty_lines: true });
  return JSON.stringify(records, null, 2);
};

module.exports = { parseCSV };
