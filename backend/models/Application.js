const mongoose = require('mongoose');

const uploadedFileSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true },
    filename: { type: String, required: true },
    path: { type: String, required: true },
    mimetype: { type: String, required: true },
    size: { type: Number, required: true },
  },
  { _id: false }
);

const timelineEventSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    message: { type: String, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    applicationNumber: {
      type: String,
      unique: true,
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    scholarship: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Scholarship',
      required: true,
    },
    personalInfo: {
      fullName: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true },
      phone: { type: String, required: true, trim: true },
      dateOfBirth: { type: String, required: true },
      nationality: { type: String, required: true, trim: true },
      country: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
    },
    educationalBackground: {
      currentInstitution: { type: String, required: true, trim: true },
      currentDegree: { type: String, required: true, trim: true },
      fieldOfStudy: { type: String, required: true, trim: true },
      gpa: { type: String, required: true, trim: true },
      graduationYear: { type: String, required: true, trim: true },
      honors: { type: String, trim: true, default: '' },
    },
    academicQualifications: {
      englishProficiency: { type: String, trim: true, default: '' },
      testScore: { type: String, trim: true, default: '' },
      researchExperience: { type: String, trim: true, default: '' },
      statementOfPurpose: { type: String, required: true, trim: true },
    },
    studyProgram: {
      targetDegree: { type: String, required: true, trim: true },
      preferredField: { type: String, required: true, trim: true },
      targetUniversity: { type: String, required: true, trim: true },
      preferredStartTerm: { type: String, required: true, trim: true },
    },
    documents: {
      cv: { type: uploadedFileSchema, required: true },
      certificates: { type: [uploadedFileSchema], default: [] },
      transcripts: { type: [uploadedFileSchema], default: [] },
    },
    status: {
      type: String,
      enum: ['Pending', 'Under Review', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    adminNotes: {
      type: String,
      trim: true,
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
    timeline: {
      type: [timelineEventSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ student: 1, scholarship: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
