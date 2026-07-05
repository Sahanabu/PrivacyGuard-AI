const express = require('express');
const {
  getAuditLogs,
  generatePrivacyReport,
  exportAuditCSV,
  exportPrivacyPDF,
  getReports,
  getRiskReport,
} = require('../controllers/report.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const router = express.Router();

router.use(protect);

router.get('/audit', getAuditLogs);
router.get('/audit/export', exportAuditCSV);
router.post('/privacy', generatePrivacyReport);
router.get('/privacy/pdf', exportPrivacyPDF);
router.get('/privacy', getReports);
router.get('/risk', getRiskReport);

module.exports = router;
