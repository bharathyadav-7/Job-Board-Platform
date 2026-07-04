const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a job title'],
      trim: true,
      index: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    salary: {
      type: String,
      required: [true, 'Please add a salary or range (e.g. 50k-80k)'],
    },
    experience: {
      type: Number,
      required: [true, 'Please specify minimum years of experience required'],
      default: 0,
    },
    skillsRequired: {
      type: [String],
      required: [true, 'Please specify required skills'],
      index: true,
    },
    employmentType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship'],
      required: true,
    },
    workSetting: {
      type: String,
      enum: ['remote', 'hybrid', 'onsite'],
      required: true,
    },
    description: {
      type: String,
      required: [true, 'Please add a job description'],
    },
    responsibilities: {
      type: [String],
      default: [],
    },
    benefits: {
      type: [String],
      default: [],
    },
    deadline: {
      type: Date,
      required: [true, 'Please add a application deadline'],
    },
    status: {
      type: String,
      enum: ['active', 'closed'],
      default: 'active',
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Job', JobSchema);
