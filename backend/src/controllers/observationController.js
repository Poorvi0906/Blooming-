const Observation = require('../models/Observation');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const {
  getTeacherClassIds,
  canAccessClass,
  canAccessStudent,
} = require('../utils/accessControl');

const listObservations = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === 'teacher') {
    const classIds = await getTeacherClassIds(req.user);
    filter.classId = { $in: classIds };
  } else if (req.user.role === 'parent') {
    const children = await Student.find({ parents: req.user._id }).select('_id');
    filter.studentId = { $in: children.map((c) => c._id) };
  }

  if (req.query.studentId) {
    const student = await Student.findById(req.query.studentId);
    if (!student) throw new ApiError(404, 'Student not found.');
    const allowed = await canAccessStudent(req.user, student);
    if (!allowed) throw new ApiError(403, 'Access denied to this student observations.');
    filter.studentId = student._id;
  }

  if (req.query.classId && req.user.role !== 'parent') {
    const allowed = await canAccessClass(req.user, req.query.classId);
    if (!allowed) throw new ApiError(403, 'Access denied to class observations.');
    filter.classId = req.query.classId;
  }

  if (req.query.area) {
    filter['ratings.area'] = req.query.area;
  }

  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = req.query.from;
    if (req.query.to) filter.date.$lte = req.query.to;
  }

  const observations = await Observation.find(filter)
    .populate('studentId', 'firstName lastName admissionNumber')
    .populate('classId', 'name')
    .populate('teacherId', 'name')
    .populate({
      path: 'activitySessionId',
      select: 'activityId date',
      populate: { path: 'activityId', select: 'title category' },
    })
    .sort({ date: -1, createdAt: -1 });

  res.status(200).json({
    success: true,
    count: observations.length,
    observations,
  });
});

const createObservation = asyncHandler(async (req, res) => {
  const { studentId, activitySessionId, date, ratings, feedback } = req.body;

  const student = await Student.findById(studentId);
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }

  const classId = req.body.classId || student.classId;
  if (!classId) {
    throw new ApiError(400, 'Student must belong to a class before recording an observation.');
  }

  const allowed = await canAccessClass(req.user, classId);
  if (!allowed) {
    throw new ApiError(403, 'You are not assigned to this student class.');
  }

  const observation = await Observation.create({
    studentId,
    classId,
    teacherId: req.user._id,
    activitySessionId: activitySessionId || null,
    date,
    ratings,
    feedback,
  });

  const populated = await Observation.findById(observation._id)
    .populate('studentId', 'firstName lastName admissionNumber')
    .populate('classId', 'name')
    .populate('teacherId', 'name');

  res.status(201).json({
    success: true,
    observation: populated,
  });
});

const updateObservation = asyncHandler(async (req, res) => {
  const obs = await Observation.findById(req.params.id);
  if (!obs) {
    throw new ApiError(404, 'Observation not found.');
  }

  if (req.user.role !== 'admin' && obs.teacherId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the recording teacher or admin can edit this observation.');
  }

  if (req.body.ratings !== undefined) obs.ratings = req.body.ratings;
  if (req.body.feedback !== undefined) obs.feedback = req.body.feedback;
  if (req.body.date !== undefined) obs.date = req.body.date;

  await obs.save();
  res.status(200).json({
    success: true,
    observation: obs,
  });
});

const deleteObservation = asyncHandler(async (req, res) => {
  const obs = await Observation.findById(req.params.id);
  if (!obs) {
    throw new ApiError(404, 'Observation not found.');
  }

  if (req.user.role !== 'admin' && obs.teacherId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the recording teacher or admin can delete this observation.');
  }

  await obs.deleteOne();
  res.status(200).json({
    success: true,
    message: 'Observation deleted.',
  });
});

module.exports = {
  listObservations,
  createObservation,
  updateObservation,
  deleteObservation,
};
