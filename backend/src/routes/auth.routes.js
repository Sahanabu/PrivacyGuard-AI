const express = require('express');
const {
  register,
  login,
  getMe,
  updateProfile,
  setupMFA,
  enableMFA,
} = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const { registerValidation, loginValidation } = require('../validators/auth.validator');

const router = express.Router();

router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/mfa/setup', protect, setupMFA);
router.post('/mfa/enable', protect, enableMFA);

module.exports = router;
