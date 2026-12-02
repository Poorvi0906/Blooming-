const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { getTeacherClassIds, canAccessStudent } = require('../utils/accessControl');

const listStudents = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === 'teacher') {
    const classIds = await getTeacherClassIds(req.user);
    filter.classId = { $in: classIds };
  } else if (req.user.role === 'parent') {
    filter.parents = req.user._id;
  }

  if (req.query.classId && req.user.role !== 'parent') {
    if (req.user.role === 'teacher') {
      const classIds = await getTeacherClassIds(req.user);
      if (!classIds.includes(req.query.classId)) {
        throw new ApiError(403, 'Access denied to students in this class.');
      }
    }
    filter.classId = req.query.classId;
  }

  if (req.query.status) {
    filter.status = req.query.status;
  }

  if (req.query.search) {
    const regex = new RegExp(req.query.search.trim(), 'i');
    filter.$or = [{ firstName: regex }, { lastName: regex }, { admissionNumber: regex }];
  }

  const students = await Student.find(filter)
    .populate('classId', 'name ageGroup')
    .populate('parents', 'name email phone')
    .sort({ firstName: 1 });

  res.status(200).json({
    success: true,
    count: students.length,
    students,
  });
});

const getStudentById = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id)
    .populate('classId', 'name ageGroup')
    .populate('parents', 'name email phone');

  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }

  const allowed = await canAccessStudent(req.user, student);
  if (!allowed) {
    throw new ApiError(403, 'Access denied to this student record.');
  }

  res.status(200).json({
    success: true,
    student,
  });
});

const createStudent = asyncHandler(async (req, res) => {
  const { admissionNumber, firstName, lastName, dateOfBirth, gender, classId, parents, notes } =
    req.body;

  const student = await Student.create({
    admissionNumber,
    firstName,
    lastName,
    dateOfBirth,
    gender,
    classId: classId || null,
    parents: Array.isArray(parents) ? parents : [],
    notes: notes || '',
  });

  const populated = await Student.findById(student._id)
    .populate('classId', 'name ageGroup')
    .populate('parents', 'name email phone');

  res.status(201).json({
    success: true,
    student: populated,
  });
});

const updateStudent = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }

  const fields = ['firstName', 'lastName', 'dateOfBirth', 'gender', 'notes', 'status'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      student[field] = req.body[field];
    }
  });

  if (req.body.classId !== undefined) {
    student.classId = req.body.classId || null;
  }
  if (req.body.parents !== undefined) {
    student.parents = Array.isArray(req.body.parents) ? req.body.parents : [];
  }

  await student.save();

  const populated = await Student.findById(student._id)
    .populate('classId', 'name ageGroup')
    .populate('parents', 'name email phone');

  res.status(200).json({
    success: true,
    student: populated,
  });
});

const toggleStudentStatus = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.id);
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }

  student.status = student.status === 'active' ? 'inactive' : 'active';
  await student.save();

  res.status(200).json({
    success: true,
    student,
  });
});

module.exports = {
  listStudents,
  getStudentById,
  createStudent,
  updateStudent,
  toggleStudentStatus,
};
