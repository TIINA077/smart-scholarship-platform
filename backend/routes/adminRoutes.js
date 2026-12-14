const express = require('express');
const {
  getAnalytics,
  generateReport,
  getSentNotifications,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/analytics', getAnalytics);
router.get('/reports', generateReport);
router.get('/notifications', getSentNotifications);

module.exports = router;
