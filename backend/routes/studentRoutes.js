const express = require('express');
const {
  getStudentProfile,
  updateStudentProfile,
  getAllStudents,
  toggleStudentStatus,
  getSavedScholarships,
  toggleSavedScholarship,
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/profile', protect, authorize('student'), getStudentProfile);
router.put('/profile', protect, authorize('student'), updateStudentProfile);
router.get('/saved', protect, authorize('student'), getSavedScholarships);
router.post('/saved/:scholarshipId', protect, authorize('student'), toggleSavedScholarship);

router.get('/', protect, authorize('admin'), getAllStudents);
router.patch('/:id/status', protect, authorize('admin'), toggleStudentStatus);

module.exports = router;
