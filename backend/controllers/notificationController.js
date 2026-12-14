const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Get notifications for logged-in user
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    res.json({
      success: true,
      unreadCount,
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark a single notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      recipient: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found.',
      });
    }

    notification.isRead = true;
    await notification.save();

    res.json({
      success: true,
      notification,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { recipient: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Broadcast notification to all students or a single student (Admin)
// @route   POST /api/notifications/broadcast
// @access  Private (Admin)
const broadcastNotification = async (req, res, next) => {
  try {
    const { title, message, type = 'announcement', recipientId = 'all' } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: 'Title and message are required.',
      });
    }

    let recipients = [];
    if (recipientId === 'all') {
      recipients = await User.find({ role: 'student', isActive: true }).select('_id');
    } else {
      const single = await User.findById(recipientId).select('_id');
      if (!single) {
        return res.status(404).json({
          success: false,
          message: 'Recipient student not found.',
        });
      }
      recipients = [single];
    }

    if (recipients.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No active student recipients found.',
      });
    }

    await Notification.insertMany(
      recipients.map((user) => ({
        recipient: user._id,
        title: title.trim(),
        message: message.trim(),
        type,
        createdBy: req.user._id,
      }))
    );

    res.status(201).json({
      success: true,
      message: `Notification sent to ${recipients.length} student(s).`,
      sentCount: recipients.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  broadcastNotification,
};
