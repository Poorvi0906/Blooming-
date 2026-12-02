const mongoose = require('mongoose');
const { DEVELOPMENTAL_AREAS } = require('../utils/constants');

const ratingSchema = new mongoose.Schema(
  {
    area: {
      type: String,
      enum: DEVELOPMENTAL_AREAS,
      required: true,
    },
    level: {
      type: Number,
      min: [1, 'Rubric level must be between 1 and 4'],
      max: [4, 'Rubric level must be between 1 and 4'],
      required: true,
    },
  },
  { _id: false }
);

const observationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required'],
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: [true, 'Class is required'],
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    activitySessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ActivitySession',
      default: null,
    },
    date: {
      type: String,
      required: [true, 'Date (YYYY-MM-DD) is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
    ratings: {
      type: [ratingSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one developmental area rating is required',
      },
    },
    feedback: {
      type: String,
      required: [true, 'Teacher feedback is required'],
      trim: true,
      maxlength: [1000, 'Feedback cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

observationSchema.index({ studentId: 1, date: -1 });

module.exports = mongoose.model('Observation', observationSchema);
