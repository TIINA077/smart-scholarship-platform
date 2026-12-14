const express = require('express');
const { body } = require('express-validator');
const { submitContactMessage, getContactMessages } = require('../controllers/contactController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('subject').trim().notEmpty().withMessage('Subject is required.'),
    body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters.'),
  ],
  validateRequest,
  submitContactMessage
);

router.get('/', protect, authorize('admin'), getContactMessages);

module.exports = router;
