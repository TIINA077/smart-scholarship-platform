const Scholarship = require('../models/Scholarship');
const SavedScholarship = require('../models/SavedScholarship');
const Application = require('../models/Application');
const User = require('../models/User');

// @desc    Get all scholarships with search & filters
// @route   GET /api/scholarships
// @access  Public
const getScholarships = async (req, res, next) => {
  try {
    const {
      q = '',
      country = '',
      university = '',
      degreeLevel = '',
      studyField = '',
      fundingType = '',
      featured = '',
      status = '',
      sort = 'latest',
      page = 1,
      limit = 50,
    } = req.query;

    const query = {};

    if (q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      query.$or = [
        { title: regex },
        { university: regex },
        { country: regex },
        { studyField: regex },
        { description: regex },
      ];
    }

    if (country.trim()) query.country = { $regex: new RegExp(`^${country.trim()}$`, 'i') };
    if (university.trim()) query.university = { $regex: new RegExp(university.trim(), 'i') };
    if (degreeLevel.trim()) query.degreeLevel = { $regex: new RegExp(`^${degreeLevel.trim()}$`, 'i') };
    if (studyField.trim()) query.studyField = { $regex: new RegExp(`^${studyField.trim()}$`, 'i') };
    if (fundingType.trim()) query.fundingType = { $regex: new RegExp(`^${fundingType.trim()}$`, 'i') };
    if (featured === 'true') query.isFeatured = true;
    if (status.trim()) query.status = status.trim();

    let sortObj = { createdAt: -1 };
    if (sort === 'deadline') sortObj = { deadline: 1 };
    if (sort === 'popular') sortObj = { viewsCount: -1, createdAt: -1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [scholarships, total, countries, universities, degreeLevels, studyFields, fundingTypes] =
      await Promise.all([
        Scholarship.find(query).sort(sortObj).skip(skip).limit(limitNum),
        Scholarship.countDocuments(query),
        Scholarship.distinct('country'),
        Scholarship.distinct('university'),
        Scholarship.distinct('degreeLevel'),
        Scholarship.distinct('studyField'),
        Scholarship.distinct('fundingType'),
      ]);

    res.json({
      success: true,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      scholarships,
      filters: {
        countries: countries.sort(),
        universities: universities.sort(),
        degreeLevels: degreeLevels.sort(),
        studyFields: studyFields.sort(),
        fundingTypes: fundingTypes.sort(),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get platform public statistics
// @route   GET /api/scholarships/stats
// @access  Public
const getPublicStats = async (req, res, next) => {
  try {
    const [totalScholarships, countries, universities, totalStudents, totalApplications] =
      await Promise.all([
        Scholarship.countDocuments(),
        Scholarship.distinct('country'),
        Scholarship.distinct('university'),
        User.countDocuments({ role: 'student' }),
        Application.countDocuments(),
      ]);

    res.json({
      success: true,
      stats: {
        totalScholarships,
        partnerCountries: countries.length,
        partnerUniversities: universities.length,
        totalStudents,
        totalApplications,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single scholarship by ID
// @route   GET /api/scholarships/:id
// @access  Public
const getScholarshipById = async (req, res, next) => {
  try {
    const scholarship = await Scholarship.findByIdAndUpdate(
      req.params.id,
      { $inc: { viewsCount: 1 } },
      { new: true }
    );

    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: 'Scholarship not found.',
      });
    }

    res.json({
      success: true,
      scholarship,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new scholarship (Admin)
// @route   POST /api/scholarships
// @access  Private (Admin)
const createScholarship = async (req, res, next) => {
  try {
    const {
      title,
      university,
      country,
      degreeLevel,
      studyField,
      fundingType,
      amount,
      deadline,
      description,
      eligibilityRequirements,
      benefits,
      requiredDocuments,
      isFeatured,
      status,
    } = req.body;

    const toArray = (val) => {
      if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
      if (typeof val === 'string') {
        return val
          .split('\n')
          .map((v) => v.trim())
          .filter(Boolean);
      }
      return [];
    };

    const scholarship = await Scholarship.create({
      title,
      university,
      country,
      degreeLevel,
      studyField,
      fundingType,
      amount,
      deadline,
      description,
      eligibilityRequirements: toArray(eligibilityRequirements),
      benefits: toArray(benefits),
      requiredDocuments: toArray(requiredDocuments),
      isFeatured: Boolean(isFeatured),
      status: status || 'Open',
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Scholarship created successfully.',
      scholarship,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a scholarship (Admin)
// @route   PUT /api/scholarships/:id
// @access  Private (Admin)
const updateScholarship = async (req, res, next) => {
  try {
    const scholarship = await Scholarship.findById(req.params.id);
    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: 'Scholarship not found.',
      });
    }

    const toArray = (val) => {
      if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
      if (typeof val === 'string') {
        return val
          .split('\n')
          .map((v) => v.trim())
          .filter(Boolean);
      }
      return [];
    };

    const fields = [
      'title',
      'university',
      'country',
      'degreeLevel',
      'studyField',
      'fundingType',
      'amount',
      'deadline',
      'description',
      'isFeatured',
      'status',
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        scholarship[field] = req.body[field];
      }
    });

    if (req.body.eligibilityRequirements !== undefined) {
      scholarship.eligibilityRequirements = toArray(req.body.eligibilityRequirements);
    }
    if (req.body.benefits !== undefined) {
      scholarship.benefits = toArray(req.body.benefits);
    }
    if (req.body.requiredDocuments !== undefined) {
      scholarship.requiredDocuments = toArray(req.body.requiredDocuments);
    }

    await scholarship.save();

    res.json({
      success: true,
      message: 'Scholarship updated successfully.',
      scholarship,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a scholarship (Admin)
// @route   DELETE /api/scholarships/:id
// @access  Private (Admin)
const deleteScholarship = async (req, res, next) => {
  try {
    const scholarship = await Scholarship.findById(req.params.id);
    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: 'Scholarship not found.',
      });
    }

    await scholarship.deleteOne();
    await SavedScholarship.deleteMany({ scholarship: req.params.id });

    res.json({
      success: true,
      message: 'Scholarship deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getScholarships,
  getPublicStats,
  getScholarshipById,
  createScholarship,
  updateScholarship,
  deleteScholarship,
};
