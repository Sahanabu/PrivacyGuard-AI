const { body } = require('express-validator');

const complianceValidation = [
  body('framework').isIn(['gdpr', 'dpdp', 'iso27001', 'hipaa']).withMessage('Invalid framework'),
  body('scanId').optional().isMongoId(),
];

module.exports = { complianceValidation };
