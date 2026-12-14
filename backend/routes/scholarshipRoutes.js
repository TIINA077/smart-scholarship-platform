const express = require('express');
const { body } = require('express-validator');
const {
  getScholarships,
  getPublicStats,
  getScholarshipById,
  createScholarship,
  updateScholarship,
  deleteScholarship,
} = require('../controllers/scholarshipController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/stats', getPublicStats);
router.get('/', getScholarships);
router.get('/:id', getScholarshipById);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('title').trim().notEmpty().withMessage('Scholarship title is required.'),
    body('university').trim().notEmpty().withMessage('University name is required.'),
    body('country').trim().notEmpty().withMessage('Country is required.'),
    body('degreeLevel').trim().notEmpty().withMessage('Degree level is required.'),
    body('studyField').trim().notEmpty().withMessage('Study field is required.'),
    body('fundingType').trim().notEmpty().withMessage('Funding type is required.'),
    body('amount').trim().notEmpty().withMessage('Funding amount is required.'),
    body('deadline').isISO8601().withMessage('Valid deadline date is required.'),
    body('description').trim().notEmpty().withMessage('Description is required.'),
  ],
  validateRequest,
  createScholarship
);

router.put('/:id', protect, authorize('admin'), updateScholarship);
router.delete('/:id', protect, authorize('admin'), deleteScholarship);

module.exports = router;
