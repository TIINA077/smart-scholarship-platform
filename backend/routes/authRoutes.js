const express = require('express');
const { body } = require('express-validator');
const {
  registerStudent,
  loginUser,
  getMe,
  forgotPassword,
  resetPassword,
  setupAdmin,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('fullName').trim().isLength({ min: 2 }).withMessage('Full name must be at least 2 characters.'),
    body('email').isEmail().withMessage('Please enter a valid email address.'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
    body('country').optional().trim(),
  ],
  validateRequest,
  registerStudent
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please enter a valid email address.'),
    body('password').notEmpty().withMessage('Password is required.'),
  ],
  validateRequest,
  loginUser
);

router.get('/me', protect, getMe);

router.post(
  '/forgot-password',
  [body('email').isEmail().withMessage('Please enter a valid email address.')],
  validateRequest,
  forgotPassword
);

router.post(
  '/reset-password',
  [
    body('email').isEmail().withMessage('Valid email is required.'),
    body('code').notEmpty().withMessage('Verification code is required.'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters.'),
  ],
  validateRequest,
  resetPassword
);

router.post(
  '/setup-admin',
  [
    body('fullName').trim().isLength({ min: 2 }).withMessage('Full name is required.'),
    body('email').isEmail().withMessage('Valid email is required.'),
    body('password').isLength({ min: 8 }).withMessage('Admin password must be at least 8 characters.'),
    body('setupKey').notEmpty().withMessage('Setup key is required.'),
  ],
  validateRequest,
  setupAdmin
);

module.exports = router;
