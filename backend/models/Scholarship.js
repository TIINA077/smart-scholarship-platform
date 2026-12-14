const mongoose = require('mongoose');

const scholarshipSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Scholarship title is required'],
      trim: true,
    },
    university: {
      type: String,
      required: [true, 'University name is required'],
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    degreeLevel: {
      type: String,
      required: [true, 'Degree level is required'],
      trim: true,
    },
    studyField: {
      type: String,
      required: [true, 'Study field is required'],
      trim: true,
    },
    fundingType: {
      type: String,
      required: [true, 'Funding type is required'],
      trim: true,
    },
    amount: {
      type: String,
      required: [true, 'Funding amount or coverage is required'],
      trim: true,
    },
    deadline: {
      type: Date,
      required: [true, 'Application deadline is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    eligibilityRequirements: {
      type: [String],
      default: [],
    },
    benefits: {
      type: [String],
      default: [],
    },
    requiredDocuments: {
      type: [String],
      default: ['Curriculum Vitae (CV)', 'Academic Transcripts', 'Degree Certificates'],
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['Open', 'Closing Soon', 'Closed'],
      default: 'Open',
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

scholarshipSchema.index({
  title: 'text',
  university: 'text',
  country: 'text',
  studyField: 'text',
  description: 'text',
});

module.exports = mongoose.model('Scholarship', scholarshipSchema);
