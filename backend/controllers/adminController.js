const User = require('../models/User');
const Scholarship = require('../models/Scholarship');
const Application = require('../models/Application');
const Notification = require('../models/Notification');

// @desc    Get Admin Dashboard analytics
// @route   GET /api/admin/analytics
// @access  Private (Admin)
const getAnalytics = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalScholarships,
      totalApplications,
      pendingApplications,
      underReviewApplications,
      approvedApplications,
      rejectedApplications,
      recentApplications,
      topScholarships,
      statusBreakdown,
      countryBreakdown,
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      Scholarship.countDocuments(),
      Application.countDocuments(),
      Application.countDocuments({ status: 'Pending' }),
      Application.countDocuments({ status: 'Under Review' }),
      Application.countDocuments({ status: 'Approved' }),
      Application.countDocuments({ status: 'Rejected' }),
      Application.find()
        .populate('student', 'fullName email country')
        .populate('scholarship', 'title university country')
        .sort({ createdAt: -1 })
        .limit(6),
      Application.aggregate([
        { $group: { _id: '$scholarship', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'scholarships',
            localField: '_id',
            foreignField: '_id',
            as: 'scholarship',
          },
        },
        { $unwind: '$scholarship' },
        {
          $project: {
            title: '$scholarship.title',
            university: '$scholarship.university',
            country: '$scholarship.country',
            applicationsCount: '$count',
          },
        },
      ]),
      Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Scholarship.aggregate([
        { $group: { _id: '$country', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),
    ]);

    res.json({
      success: true,
      analytics: {
        totalStudents,
        totalScholarships,
        totalApplications,
        pendingApplications: pendingApplications + underReviewApplications,
        rawPending: pendingApplications,
        underReviewApplications,
        approvedApplications,
        rejectedApplications,
        recentApplications,
        topScholarships,
        statusBreakdown,
        countryBreakdown,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate downloadable/viewable reports (Admin)
// @route   GET /api/admin/reports
// @access  Private (Admin)
const generateReport = async (req, res, next) => {
  try {
    const { type = 'applications', format = 'json' } = req.query;

    let rows = [];
    let headers = [];

    if (type === 'applications') {
      const apps = await Application.find()
        .populate('student', 'fullName email country')
        .populate('scholarship', 'title university country degreeLevel fundingType')
        .sort({ createdAt: -1 });

      headers = [
        'Application Number',
        'Student Name',
        'Email',
        'Scholarship',
        'University',
        'Country',
        'Degree Level',
        'GPA',
        'Status',
        'Submitted At',
      ];

      rows = apps.map((a) => ({
        applicationNumber: a.applicationNumber,
        studentName: a.personalInfo?.fullName || a.student?.fullName || '',
        email: a.personalInfo?.email || a.student?.email || '',
        scholarship: a.scholarship?.title || '',
        university: a.scholarship?.university || '',
        country: a.scholarship?.country || '',
        degreeLevel: a.studyProgram?.targetDegree || a.scholarship?.degreeLevel || '',
        gpa: a.educationalBackground?.gpa || '',
        status: a.status,
        submittedAt: new Date(a.createdAt).toISOString().split('T')[0],
      }));
    } else if (type === 'scholarships') {
      const scholarships = await Scholarship.find().sort({ createdAt: -1 });
      headers = [
        'Title',
        'University',
        'Country',
        'Degree Level',
        'Study Field',
        'Funding Type',
        'Amount',
        'Deadline',
        'Status',
        'Views',
      ];
      rows = scholarships.map((s) => ({
        title: s.title,
        university: s.university,
        country: s.country,
        degreeLevel: s.degreeLevel,
        studyField: s.studyField,
        fundingType: s.fundingType,
        amount: s.amount,
        deadline: new Date(s.deadline).toISOString().split('T')[0],
        status: s.status,
        views: s.viewsCount,
      }));
    } else if (type === 'students') {
      const students = await User.find({ role: 'student' }).select('-password').sort({ createdAt: -1 });
      headers = ['Full Name', 'Email', 'Country', 'Account Status', 'Registered Date'];
      rows = students.map((st) => ({
        fullName: st.fullName,
        email: st.email,
        country: st.country || 'N/A',
        accountStatus: st.isActive ? 'Active' : 'Inactive',
        registeredDate: new Date(st.createdAt).toISOString().split('T')[0],
      }));
    }

    if (format === 'csv') {
      const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
      const csvLines = [
        headers.join(','),
        ...rows.map((row) => Object.values(row).map(escapeCsv).join(',')),
      ];
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="smart-scholarship-${type}-report.csv"`
      );
      return res.send(csvLines.join('\n'));
    }

    res.json({
      success: true,
      reportType: type,
      generatedAt: new Date().toISOString(),
      totalRecords: rows.length,
      headers,
      rows,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get sent broadcast notifications history (Admin)
// @route   GET /api/admin/notifications
// @access  Private (Admin)
const getSentNotifications = async (req, res, next) => {
  try {
    const recent = await Notification.find({ createdBy: req.user._id })
      .populate('recipient', 'fullName email')
      .sort({ createdAt: -1 })
      .limit(30);

    res.json({
      success: true,
      notifications: recent,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAnalytics,
  generateReport,
  getSentNotifications,
};
