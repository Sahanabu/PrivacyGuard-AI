const Tesseract = require('tesseract.js');
const path = require('path');

const parseImage = async (filePath) => {
  try {
    const { data: { text } } = await Tesseract.recognize(filePath, 'eng', {
      logger: () => {},
    });

    const cleaned = text?.trim();
    if (cleaned && cleaned.length > 5) {
      return cleaned;
    }

    return `[OCR completed but no readable text found in image: ${path.basename(filePath)}]`;
  } catch (error) {
    console.error('OCR error:', error.message);
    return `[OCR failed for ${path.basename(filePath)}: ${error.message}]`;
  }
};

module.exports = { parseImage };
