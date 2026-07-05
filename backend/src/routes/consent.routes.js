const express = require('express');
const {
  grantConsent,
  withdrawConsent,
  getConsents,
  getConsentHistory,
  updateConsent,
} = require('../controllers/consent.controller');
const { protect } = require('../middleware/auth.middleware');
const { consentValidation } = require('../validators/scanner.validator');

const router = express.Router();

router.use(protect);

router.post('/', consentValidation, grantConsent);
router.get('/', getConsents);
router.get('/history', getConsentHistory);
router.put('/:id', updateConsent);
router.post('/:id/withdraw', withdrawConsent);

module.exports = router;
