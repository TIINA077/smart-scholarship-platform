const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const Application = require('../models/Application');
const SavedScholarship = require('../models/SavedScholarship');
const Scholarship = require('../models/Scholarship');

// @desc    Get logged-in student's profile & dashboard summary
// @route   GET /api/students/profile
// @access  Private (Student)
const getStudentProfile = async (req, res, next) => {
  try {
    let profile = await StudentProfile.findOne({ user: req.user._id });
    if (!profile) {
      profile = await StudentProfile.create({
        user: req.user._id,
        nationality: req.user.country || '',
      });
    }

    const [applications, savedRecords] = await Promise.all([
      Application.find({ student: req.user._id })
        .populate('scholarship', 'title university country degreeLevel fundingType deadline amount')
        .sort({ createdAt: -1 }),
      SavedScholarship.find({ student: req.user._id })
        .populate('scholarship')
        .sort({ createdAt: -1 }),
    ]);

    const stats = {
      totalApplications: applications.length,
      pendingApplications: applications.filter((a) => ['Pending', 'Under Review'].includes(a.status)).length,
      approvedApplications: applications.filter((a) => a.status === 'Approved').length,
      rejectedApplications: applications.filter((a) => a.status === 'Rejected').length,
      savedCount: savedRecords.filter((s) => s.scholarship).length,
    };

    res.json({
      success: true,
      user: req.user,
      profile,
      stats,
      recentApplications: applications.slice(0, 5),
      savedScholarships: savedRecords.filter((s) => s.scholarship).map((s) => s.scholarship),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update logged-in student's profile
// @route   PUT /api/students/profile
// @access  Private (Student)
const updateStudentProfile = async (req, res, next) => {
  try {
    const {
      fullName,
      country,
      phone,
      dateOfBirth,
      gender,
      nationality,
      address,
      currentEducationLevel,
      institution,
      fieldOfStudy,
      gpa,
      graduationYear,
      languages,
      bio,
      achievements,
    } = req.body;

    const user = await User.findById(req.user._id);
    if (fullName) user.fullName = fullName.trim();
    if (country !== undefined) user.country = country.trim();
    await user.save({ validateBeforeSave: false });

    const profileUpdates = {
      phone: phone ?? '',
      gender: gender ?? '',
      nationality: nationality ?? '',
      address: address ?? '',
      currentEducationLevel: currentEducationLevel ?? "Bachelor's",
      institution: institution ?? '',
      fieldOfStudy: fieldOfStudy ?? '',
      gpa: gpa ?? '',
      graduationYear: graduationYear ?? '',
      languages: languages ?? '',
      bio: bio ?? '',
      achievements: achievements ?? '',
    };

    if (dateOfBirth) {
      profileUpdates.dateOfBirth = new Date(dateOfBirth);
    }

    const profile = await StudentProfile.findOneAndUpdate(
      { user: req.user._id },
      { $set: profileUpdates },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Student profile updated successfully.',
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        country: user.country,
      },
      profile,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all students (Admin)
// @route   GET /api/students
// @access  Private (Admin)
const getAllStudents = async (req, res, next) => {
  try {
    const { search = '' } = req.query;
    const query = { role: 'student' };

    if (search.trim()) {
      query.$or = [
        { fullName: { $regex: search.trim(), $options: 'i' } },
        { email: { $regex: search.trim(), $options: 'i' } },
        { country: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const students = await User.find(query).select('-password').sort({ createdAt: -1 });
    const studentIds = students.map((s) => s._id);

    const [profiles, appCounts] = await Promise.all([
      StudentProfile.find({ user: { $in: studentIds } }),
      Application.aggregate([
        { $match: { student: { $in: studentIds } } },
        { $group: { _id: '$student', count: { $sum: 1 } } },
      ]),
    ]);

    const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));
    const countMap = new Map(appCounts.map((c) => [c._id.toString(), c.count]));

    const enrichedStudents = students.map((student) => ({
      ...student.toObject(),
      profile: profileMap.get(student._id.toString()) || null,
      applicationsCount: countMap.get(student._id.toString()) || 0,
    }));

    res.json({
      success: true,
      count: enrichedStudents.length,
      students: enrichedStudents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle student account active status (Admin)
// @route   PATCH /api/students/:id/status
// @access  Private (Admin)
const toggleStudentStatus = async (req, res, next) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    student.isActive = !student.isActive;
    await student.save({ validateBeforeSave: false });

    res.json({
      success: true,
      message: `Student account ${student.isActive ? 'activated' : 'deactivated'} successfully.`,
      student,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get saved scholarships for logged-in student
// @route   GET /api/students/saved
// @access  Private (Student)
const getSavedScholarships = async (req, res, next) => {
  try {
    const saved = await SavedScholarship.find({ student: req.user._id })
      .populate('scholarship')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      savedScholarships: saved.filter((item) => item.scholarship).map((item) => item.scholarship),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle saved scholarship
// @route   POST /api/students/saved/:scholarshipId
// @access  Private (Student)
const toggleSavedScholarship = async (req, res, next) => {
  try {
    const { scholarshipId } = req.params;
    const scholarship = await Scholarship.findById(scholarshipId);
    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: 'Scholarship not found.',
      });
    }

    const existing = await SavedScholarship.findOne({
      student: req.user._id,
      scholarship: scholarshipId,
    });

    if (existing) {
      await existing.deleteOne();
      return res.json({
        success: true,
        saved: false,
        message: 'Scholarship removed from saved list.',
      });
    }

    await SavedScholarship.create({
      student: req.user._id,
      scholarship: scholarshipId,
    });

    res.status(201).json({
      success: true,
      saved: true,
      message: 'Scholarship saved to your dashboard.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudentProfile,
  updateStudentProfile,
  getAllStudents,
  toggleStudentStatus,
  getSavedScholarships,
  toggleSavedScholarship,
};
