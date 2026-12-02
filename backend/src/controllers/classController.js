const Class = require('../models/Class');
const Student = require('../models/Student');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getTeacherClassIds, canAccessClass } = require('../utils/accessControl');

const listClasses = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'teacher') {
    const teacherClassIds = await getTeacherClassIds(req.user);
    filter._id = { $in: teacherClassIds };
  }

  const classes = await Class.find(filter)
    .populate('teachers', 'name email')
    .sort({ name: 1 })
    .lean();

  const studentCounts = await Student.aggregate([
    { $match: { status: 'active', classId: { $ne: null } } },
    { $group: { _id: '$classId', count: { $sum: 1 } } },
  ]);

  const countMap = new Map(studentCounts.map((s) => [s._id.toString(), s.count]));
  const enriched = classes.map((cls) => ({
    ...cls,
    studentCount: countMap.get(cls._id.toString()) || 0,
  }));

  res.status(200).json({
    success: true,
    count: enriched.length,
    classes: enriched,
  });
});

const getClassById = asyncHandler(async (req, res) => {
  const cls = await Class.findById(req.params.id).populate('teachers', 'name email phone');
  if (!cls) {
    throw new ApiError(404, 'Class not found.');
  }

  const allowed = await canAccessClass(req.user, cls._id);
  if (!allowed) {
    throw new ApiError(403, 'Access denied to this class.');
  }

  const students = await Student.find({ classId: cls._id })
    .populate('parents', 'name email phone')
    .sort({ firstName: 1 });

  res.status(200).json({
    success: true,
    classItem: cls,
    students,
  });
});

const createClass = asyncHandler(async (req, res) => {
  const { name, ageGroup, academicYear, teachers, capacity } = req.body;
  const teacherIds = Array.isArray(teachers) ? teachers : [];

  const cls = await Class.create({
    name,
    ageGroup,
    academicYear: academicYear || '2026-2027',
    teachers: teacherIds,
    capacity: capacity || 20,
  });

  if (teacherIds.length > 0) {
    await User.updateMany(
      { _id: { $in: teacherIds }, role: 'teacher' },
      { $addToSet: { assignedClasses: cls._id } }
    );
  }

  const populated = await Class.findById(cls._id).populate('teachers', 'name email');

  res.status(201).json({
    success: true,
    classItem: populated,
  });
});

const updateClass = asyncHandler(async (req, res) => {
  const { name, ageGroup, academicYear, teachers, capacity, isActive } = req.body;
  const cls = await Class.findById(req.params.id);
  if (!cls) {
    throw new ApiError(404, 'Class not found.');
  }

  if (name !== undefined) cls.name = name;
  if (ageGroup !== undefined) cls.ageGroup = ageGroup;
  if (academicYear !== undefined) cls.academicYear = academicYear;
  if (capacity !== undefined) cls.capacity = capacity;
  if (isActive !== undefined) cls.isActive = isActive;

  if (teachers !== undefined) {
    const teacherIds = Array.isArray(teachers) ? teachers : [];
    cls.teachers = teacherIds;

    await User.updateMany({ assignedClasses: cls._id }, { $pull: { assignedClasses: cls._id } });
    if (teacherIds.length > 0) {
      await User.updateMany(
        { _id: { $in: teacherIds }, role: 'teacher' },
        { $addToSet: { assignedClasses: cls._id } }
      );
    }
  }

  await cls.save();
  const populated = await Class.findById(cls._id).populate('teachers', 'name email');

  res.status(200).json({
    success: true,
    classItem: populated,
  });
});

const deleteClass = asyncHandler(async (req, res) => {
  const cls = await Class.findById(req.params.id);
  if (!cls) {
    throw new ApiError(404, 'Class not found.');
  }

  const enrolledCount = await Student.countDocuments({ classId: cls._id, status: 'active' });
  if (enrolledCount > 0) {
    throw new ApiError(400, 'Cannot delete a class that has active enrolled students.');
  }

  await User.updateMany({ assignedClasses: cls._id }, { $pull: { assignedClasses: cls._id } });
  await cls.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Class deleted successfully.',
  });
});

module.exports = {
  listClasses,
  getClassById,
  createClass,
  updateClass,
  deleteClass,
};
