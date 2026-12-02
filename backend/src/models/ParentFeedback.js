const mongoose = require('mongoose');

const PARENT_MOODS = ['Happy', 'Calm', 'Energetic', 'Tired', 'Needs Extra Care'];

const parentFeedbackSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required'],
    },
    classId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      default: null,
    },
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: String,
      required: [true, 'Date (YYYY-MM-DD) is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
    mood: {
      type: String,
      enum: PARENT_MOODS,
      default: 'Happy',
    },
    feedback: {
      type: String,
      required: [true, 'Daily behaviour note or feedback is required'],
      trim: true,
      maxlength: [1000, 'Feedback cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

parentFeedbackSchema.index({ studentId: 1, date: -1 });

module.exports = mongoose.model('ParentFeedback', parentFeedbackSchema);
module.exports.PARENT_MOODS = PARENT_MOODS;
