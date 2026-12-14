const express = require('express');
const {
  submitApplication,
  getMyApplications,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  downloadApplicationDocument,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadApplicationDocs } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.post('/', protect, authorize('student'), uploadApplicationDocs, submitApplication);
router.get('/my', protect, authorize('student'), getMyApplications);
router.get('/', protect, authorize('admin'), getAllApplications);
router.get('/:id', protect, getApplicationById);
router.put('/:id/status', protect, authorize('admin'), updateApplicationStatus);
router.get('/:id/documents/:filename', protect, downloadApplicationDocument);

module.exports = router;
