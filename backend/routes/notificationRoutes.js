const express = require('express');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  broadcastNotification,
} = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, getNotifications);
router.put('/read-all', protect, markAllAsRead);
router.put('/:id/read', protect, markAsRead);
router.post('/broadcast', protect, authorize('admin'), broadcastNotification);

module.exports = router;
