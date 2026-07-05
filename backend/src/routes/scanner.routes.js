const express = require('express');
const {
  scanText,
  uploadAndScan,
  getScans,
  getScanById,
  getAIRecommendations,
  getUploadedFiles,
} = require('../controllers/scanner.controller');
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

const router = express.Router();

router.use(protect);

router.post('/text', scanText);
router.post('/upload', upload.single('file'), uploadAndScan);
router.get('/', getScans);
router.get('/files', getUploadedFiles);
router.get('/:id', getScanById);
router.get('/:id/recommendations', getAIRecommendations);

module.exports = router;
