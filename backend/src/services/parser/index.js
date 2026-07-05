const path = require('path');
const { parsePDF } = require('./pdfParser');
const { parseDOCX } = require('./docxParser');
const { parseCSV } = require('./csvParser');
const { parseImage } = require('./imageParser');
const fs = require('fs');

const getFileType = (mimeType, fileName) => {
  const ext = path.extname(fileName).toLowerCase();
  if (mimeType === 'application/pdf' || ext === '.pdf') return 'pdf';
  if (mimeType.includes('wordprocessingml') || ext === '.docx') return 'docx';
  if (mimeType === 'text/csv' || ext === '.csv') return 'csv';
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType === 'text/plain' || ext === '.txt') return 'text';
  return 'other';
};

const extractText = async (filePath, mimeType, fileName) => {
  const fileType = getFileType(mimeType, fileName);

  switch (fileType) {
    case 'pdf':
      return { text: await parsePDF(filePath), fileType };
    case 'docx':
      return { text: await parseDOCX(filePath), fileType };
    case 'csv':
      return { text: parseCSV(filePath), fileType };
    case 'image':
      return { text: await parseImage(filePath), fileType };
    case 'text':
      return { text: fs.readFileSync(filePath, 'utf-8'), fileType };
    default:
      return { text: '', fileType };
  }
};

module.exports = { extractText, getFileType };
