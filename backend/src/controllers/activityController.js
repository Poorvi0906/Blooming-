const Activity = require('../models/Activity');
const ActivitySession = require('../models/ActivitySession');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { canAccessClass, canAccessStudent, getTeacherClassIds } = require('../utils/accessControl');

const listActivities = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.activeOnly === 'true') {
    filter.isActive = true;
  }
  if (req.query.category) {
    filter.category = req.query.category;
  }
  if (req.query.area) {
    filter.developmentalAreas = req.query.area;
  }

  const activities = await Activity.find(filter).sort({ title: 1 });
  res.status(200).json({
    success: true,
    count: activities.length,
    activities,
  });
});

const createActivity = asyncHandler(async (req, res) => {
  const { title, category, description, developmentalAreas } = req.body;
  const activity = await Activity.create({
    title,
    category,
    description: description || '',
    developmentalAreas,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    activity,
  });
});

const updateActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.findById(req.params.id);
  if (!activity) {
    throw new ApiError(404, 'Activity not found.');
  }

  const fields = ['title', 'category', 'description', 'developmentalAreas', 'isActive'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) {
      activity[f] = req.body[f];
    }
  });

  await activity.save();
  res.status(200).json({
    success: true,
    activity,
  });
});

const deleteActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.findById(req.params.id);
  if (!activity) {
    throw new ApiError(404, 'Activity not found.');
  }

  activity.isActive = !activity.isActive;
  await activity.save();

  res.status(200).json({
    success: true,
    activity,
  });
});

const listActivitySessions = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === 'teacher') {
    const classIds = await getTeacherClassIds(req.user);
    filter.classId = { $in: classIds };
  }

  if (req.query.classId) {
    const allowed = await canAccessClass(req.user, req.query.classId);
    if (!allowed) {
      throw new ApiError(403, 'Access denied to sessions for this class.');
    }
    filter.classId = req.query.classId;
  }

  if (req.query.date) {
    filter.date = req.query.date;
  }

  const sessions = await ActivitySession.find(filter)
    .populate('activityId', 'title category developmentalAreas')
    .populate('classId', 'name ageGroup')
    .populate('teacherId', 'name')
    .populate('participants', 'firstName lastName admissionNumber')
    .sort({ date: -1, createdAt: -1 });

  res.status(200).json({
    success: true,
    count: sessions.length,
    sessions,
  });
});

const createActivitySession = asyncHandler(async (req, res) => {
  const { activityId, classId, date, participants, notes } = req.body;

  const allowed = await canAccessClass(req.user, classId);
  if (!allowed) {
    throw new ApiError(403, 'You are not assigned to this class.');
  }

  const activity = await Activity.findById(activityId);
  if (!activity || !activity.isActive) {
    throw new ApiError(404, 'Active activity not found in catalogue.');
  }

  const session = await ActivitySession.create({
    activityId,
    classId,
    teacherId: req.user._id,
    date,
    participants: Array.isArray(participants) ? participants : [],
    notes: notes || '',
  });

  const populated = await ActivitySession.findById(session._id)
    .populate('activityId', 'title category developmentalAreas')
    .populate('classId', 'name ageGroup')
    .populate('teacherId', 'name')
    .populate('participants', 'firstName lastName admissionNumber');

  res.status(201).json({
    success: true,
    session: populated,
  });
});

const getStudentActivitySessions = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.studentId);
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }

  const allowed = await canAccessStudent(req.user, student);
  if (!allowed) {
    throw new ApiError(403, 'Access denied to this student activity history.');
  }

  const sessions = await ActivitySession.find({ participants: student._id })
    .populate('activityId', 'title category developmentalAreas')
    .populate('classId', 'name')
    .populate('teacherId', 'name')
    .sort({ date: -1, createdAt: -1 });

  res.status(200).json({
    success: true,
    count: sessions.length,
    sessions,
  });
});

module.exports = {
  listActivities,
  createActivity,
  updateActivity,
  deleteActivity,
  listActivitySessions,
  createActivitySession,
  getStudentActivitySessions,
};
