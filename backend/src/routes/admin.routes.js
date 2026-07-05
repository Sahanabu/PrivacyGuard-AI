const express = require('express');
const {
  getUsers,
  updateUserRole,
  toggleUserStatus,
  getSystemStats,
  getAllAIRequests,
  getAnalytics,
} = require('../controllers/admin.controller');
const { protect } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

const router = express.Router();

router.use(protect);
router.use(authorize('admin', 'compliance_officer'));

router.get('/users', getUsers);
router.put('/users/:id/role', authorize('admin'), updateUserRole);
router.put('/users/:id/toggle', authorize('admin'), toggleUserStatus);
router.get('/stats', getSystemStats);
router.get('/ai-requests', getAllAIRequests);
router.get('/analytics', getAnalytics);

module.exports = router;
