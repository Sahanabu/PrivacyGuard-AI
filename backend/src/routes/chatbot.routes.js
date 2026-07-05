const express = require('express');
const { chat, getDashboard } = require('../controllers/chatbot.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(protect);

router.post('/chat', chat);
router.get('/dashboard', getDashboard);

module.exports = router;
