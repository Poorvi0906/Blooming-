const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { canAccessClass, canAccessStudent } = require('../utils/accessControl');
const {
  computeStudentAnalytics,
  computeClassAnalytics,
  computePreschoolOverview,
} = require('../services/analyticsService');

const getStudentAnalytics = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.studentId)
    .populate('classId', 'name ageGroup');

  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }

  const allowed = await canAccessStudent(req.user, student);
  if (!allowed) {
    throw new ApiError(403, 'Access denied to analytics for this student.');
  }

  const analytics = await computeStudentAnalytics(student._id, {
    from: req.query.from,
    to: req.query.to,
  });

  res.status(200).json({
    success: true,
    student: {
      id: student._id,
      firstName: student.firstName,
      lastName: student.lastName,
      admissionNumber: student.admissionNumber,
      classId: student.classId,
    },
    analytics,
  });
});

const getClassAnalytics = asyncHandler(async (req, res) => {
  const allowed = await canAccessClass(req.user, req.params.classId);
  if (!allowed) {
    throw new ApiError(403, 'Access denied to analytics for this class.');
  }

  const analytics = await computeClassAnalytics(req.params.classId);
  res.status(200).json({
    success: true,
    analytics,
  });
});

const getOverviewAnalytics = asyncHandler(async (req, res) => {
  const overview = await computePreschoolOverview();
  res.status(200).json({
    success: true,
    overview,
  });
});

module.exports = {
  getStudentAnalytics,
  getClassAnalytics,
  getOverviewAnalytics,
};
