const { body } = require('express-validator');

const scanTextValidation = [
  body('text').optional().isString(),
  body('fileId').optional().isMongoId(),
];

const consentValidation = [
  body('dataTypes').isArray({ min: 1 }).withMessage('At least one data type required'),
  body('purpose').trim().notEmpty().withMessage('Purpose is required'),
  body('aiProcessing').optional().isBoolean(),
];

module.exports = { scanTextValidation, consentValidation };
