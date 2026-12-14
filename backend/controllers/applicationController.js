const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const Application = require('../models/Application');
const Scholarship = require('../models/Scholarship');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { uploadsDir } = require('../middleware/uploadMiddleware');

const parseSection = (raw) => {
  if (!raw) return {};
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
};

const formatFileMeta = (file) => ({
  originalName: file.originalname,
  filename: file.filename,
  path: `/uploads/${file.filename}`,
  mimetype: file.mimetype,
  size: file.size,
});

const cleanupUploadedFiles = (files) => {
  if (!files) return;
  const all = [
    ...(files.cv || []),
    ...(files.certificates || []),
    ...(files.transcripts || []),
  ];
  all.forEach((f) => {
    if (f.path && fs.existsSync(f.path)) {
      fs.unlink(f.path, () => {});
    }
  });
};

// @desc    Submit a scholarship application with documents
// @route   POST /api/applications
// @access  Private (Student)
const submitApplication = async (req, res, next) => {
  try {
    const { scholarshipId } = req.body;

    if (!scholarshipId) {
      cleanupUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        message: 'Please select a scholarship to apply for.',
      });
    }

    const scholarship = await Scholarship.findById(scholarshipId);
    if (!scholarship) {
      cleanupUploadedFiles(req.files);
      return res.status(404).json({
        success: false,
        message: 'Selected scholarship was not found.',
      });
    }

    if (scholarship.status === 'Closed') {
      cleanupUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        message: 'This scholarship is currently closed for applications.',
      });
    }

    const existing = await Application.findOne({
      student: req.user._id,
      scholarship: scholarshipId,
    });
    if (existing) {
      cleanupUploadedFiles(req.files);
      return res.status(409).json({
        success: false,
        message: 'You have already submitted an application for this scholarship.',
      });
    }

    if (!req.files || !req.files.cv || req.files.cv.length === 0) {
      cleanupUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        message: 'Curriculum Vitae (CV) file is required.',
      });
    }

    if (!req.files.transcripts || req.files.transcripts.length === 0) {
      cleanupUploadedFiles(req.files);
      return res.status(400).json({
        success: false,
        message: 'At least one academic transcript file is required.',
      });
    }

    const personalInfo = parseSection(req.body.personalInfo);
    const educationalBackground = parseSection(req.body.educationalBackground);
    const academicQualifications = parseSection(req.body.academicQualifications);
    const studyProgram = parseSection(req.body.studyProgram);

    const applicationNumber = `APP-${new Date().getFullYear()}-${crypto
      .randomBytes(3)
      .toString('hex')
      .toUpperCase()}`;

    const application = await Application.create({
      applicationNumber,
      student: req.user._id,
      scholarship: scholarship._id,
      personalInfo,
      educationalBackground,
      academicQualifications,
      studyProgram,
      documents: {
        cv: formatFileMeta(req.files.cv[0]),
        certificates: (req.files.certificates || []).map(formatFileMeta),
        transcripts: (req.files.transcripts || []).map(formatFileMeta),
      },
      status: 'Pending',
      timeline: [
        {
          status: 'Pending',
          message: 'Application submitted and queued for initial verification.',
          updatedBy: req.user._id,
          timestamp: new Date(),
        },
      ],
    });

    await Notification.create({
      recipient: req.user._id,
      title: 'Application Submitted',
      message: `Your application (${applicationNumber}) for "${scholarship.title}" has been received and is pending review.`,
      type: 'application',
      relatedApplication: application._id,
      relatedScholarship: scholarship._id,
    });

    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((admin) => ({
          recipient: admin._id,
          title: 'New Scholarship Application',
          message: `${req.user.fullName} submitted application ${applicationNumber} for "${scholarship.title}".`,
          type: 'application',
          relatedApplication: application._id,
          relatedScholarship: scholarship._id,
        }))
      );
    }

    const populated = await Application.findById(application._id).populate(
      'scholarship',
      'title university country degreeLevel fundingType deadline amount'
    );

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      application: populated,
    });
  } catch (error) {
    cleanupUploadedFiles(req.files);
    next(error);
  }
};

// @desc    Get logged-in student's applications
// @route   GET /api/applications/my
// @access  Private (Student)
const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate('scholarship', 'title university country degreeLevel studyField fundingType amount deadline status')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all applications (Admin)
// @route   GET /api/applications
// @access  Private (Admin)
const getAllApplications = async (req, res, next) => {
  try {
    const { status = '', search = '', scholarshipId = '' } = req.query;
    const query = {};

    if (status.trim()) query.status = status.trim();
    if (scholarshipId.trim()) query.scholarship = scholarshipId.trim();

    let applications = await Application.find(query)
      .populate('student', 'fullName email country')
      .populate('scholarship', 'title university country degreeLevel fundingType deadline')
      .populate('reviewedBy', 'fullName email')
      .sort({ createdAt: -1 });

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      applications = applications.filter(
        (app) =>
          app.applicationNumber.toLowerCase().includes(q) ||
          app.personalInfo?.fullName?.toLowerCase().includes(q) ||
          app.student?.fullName?.toLowerCase().includes(q) ||
          app.student?.email?.toLowerCase().includes(q) ||
          app.scholarship?.title?.toLowerCase().includes(q)
      );
    }

    res.json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single application details
// @route   GET /api/applications/:id
// @access  Private (Owner Student or Admin)
const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('student', 'fullName email country')
      .populate('scholarship')
      .populate('reviewedBy', 'fullName email')
      .populate('timeline.updatedBy', 'fullName role');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    const isOwner = application.student._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this application.',
      });
    }

    res.json({
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update application status (Admin)
// @route   PUT /api/applications/:id/status
// @access  Private (Admin)
const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, adminNotes = '' } = req.body;
    const validStatuses = ['Pending', 'Under Review', 'Approved', 'Rejected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const application = await Application.findById(req.params.id).populate('scholarship', 'title');
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    application.status = status;
    application.adminNotes = adminNotes;
    application.reviewedBy = req.user._id;
    application.reviewedAt = new Date();
    application.timeline.push({
      status,
      message: adminNotes.trim()
        ? `Status updated to ${status}: ${adminNotes.trim()}`
        : `Application status updated to ${status} by administrator.`,
      updatedBy: req.user._id,
      timestamp: new Date(),
    });

    await application.save();

    const statusMessages = {
      Pending: 'has been moved back to Pending queue.',
      'Under Review': 'is now Under Review by the scholarship committee.',
      Approved: 'has been APPROVED! Congratulations on your scholarship offer.',
      Rejected: 'was not selected this cycle. Please review committee feedback.',
    };

    await Notification.create({
      recipient: application.student,
      title: `Application ${status}: ${application.scholarship?.title || 'Scholarship'}`,
      message: `Your application (${application.applicationNumber}) ${statusMessages[status]}${
        adminNotes.trim() ? ` Note: ${adminNotes.trim()}` : ''
      }`,
      type: 'application',
      relatedApplication: application._id,
      relatedScholarship: application.scholarship?._id,
      createdBy: req.user._id,
    });

    const updated = await Application.findById(application._id)
      .populate('student', 'fullName email country')
      .populate('scholarship', 'title university country degreeLevel fundingType deadline')
      .populate('reviewedBy', 'fullName email');

    res.json({
      success: true,
      message: `Application status updated to ${status}.`,
      application: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download/view an application document securely
// @route   GET /api/applications/:id/documents/:filename
// @access  Private (Owner Student or Admin)
const downloadApplicationDocument = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found.',
      });
    }

    const isOwner = application.student.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access these documents.',
      });
    }

    const requestedName = path.basename(req.params.filename);
    const allDocs = [
      application.documents.cv,
      ...(application.documents.certificates || []),
      ...(application.documents.transcripts || []),
    ].filter(Boolean);

    const matchedDoc = allDocs.find((d) => d.filename === requestedName);
    if (!matchedDoc) {
      return res.status(404).json({
        success: false,
        message: 'Document not found on this application.',
      });
    }

    const filePath = path.join(uploadsDir, requestedName);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File missing from storage.',
      });
    }

    res.setHeader('Content-Type', matchedDoc.mimetype || 'application/octet-stream');
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(matchedDoc.originalName || requestedName)}"`
    );
    fs.createReadStream(filePath).pipe(res);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitApplication,
  getMyApplications,
  getAllApplications,
  getApplicationById,
  updateApplicationStatus,
  downloadApplicationDocument,
};
