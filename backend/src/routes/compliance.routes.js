const express = require('express');
const {
  checkCompliance,
  checkAllCompliance,
  getComplianceReports,
  getComplianceById,
} = require('../controllers/compliance.controller');
const { protect } = require('../middleware/auth.middleware');
const { complianceValidation } = require('../validators/compliance.validator');

const router = express.Router();

router.use(protect);

router.post('/check', complianceValidation, checkCompliance);
router.get('/check-all', checkAllCompliance);
router.get('/reports', getComplianceReports);
router.get('/reports/:id', getComplianceById);

module.exports = router;
