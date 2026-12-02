const ParentFeedback = require('../models/ParentFeedback');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getTeacherClassIds, canAccessStudent } = require('../utils/accessControl');

const listParentFeedback = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === 'parent') {
    const children = await Student.find({ parents: req.user._id }).select('_id');
    filter.studentId = { $in: children.map((c) => c._id) };
  } else if (req.user.role === 'teacher') {
    const classIds = await getTeacherClassIds(req.user);
    filter.classId = { $in: classIds };
  }

  if (req.query.studentId) {
    const student = await Student.findById(req.query.studentId);
    if (!student) throw new ApiError(404, 'Student not found.');
    const allowed = await canAccessStudent(req.user, student);
    if (!allowed) throw new ApiError(403, 'Access denied to this student feedback.');
    filter.studentId = student._id;
  }

  const entries = await ParentFeedback.find(filter)
    .populate('studentId', 'firstName lastName admissionNumber')
    .populate('classId', 'name')
    .populate('parentId', 'name')
    .sort({ date: -1, createdAt: -1 });

  res.status(200).json({
    success: true,
    count: entries.length,
    entries,
  });
});

const createParentFeedback = asyncHandler(async (req, res) => {
  const { studentId, date, mood, feedback } = req.body;

  const student = await Student.findById(studentId);
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }

  const allowed = await canAccessStudent(req.user, student);
  if (!allowed) {
    throw new ApiError(403, 'You can only submit feedback for your linked child.');
  }

  const entry = await ParentFeedback.create({
    studentId: student._id,
    classId: student.classId || null,
    parentId: req.user._id,
    date,
    mood: mood || 'Happy',
    feedback,
  });

  const populated = await ParentFeedback.findById(entry._id)
    .populate('studentId', 'firstName lastName admissionNumber')
    .populate('classId', 'name')
    .populate('parentId', 'name');

  res.status(201).json({
    success: true,
    entry: populated,
  });
});

const deleteParentFeedback = asyncHandler(async (req, res) => {
  const entry = await ParentFeedback.findById(req.params.id);
  if (!entry) {
    throw new ApiError(404, 'Feedback entry not found.');
  }

  if (req.user.role !== 'admin' && entry.parentId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the submitting parent or admin can delete this entry.');
  }

  await entry.deleteOne();
  res.status(200).json({
    success: true,
    message: 'Feedback entry deleted.',
  });
});

module.exports = {
  listParentFeedback,
  createParentFeedback,
  deleteParentFeedback,
};
