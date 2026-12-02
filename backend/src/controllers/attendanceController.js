const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { canAccessClass, canAccessStudent } = require('../utils/accessControl');

const markAttendance = asyncHandler(async (req, res) => {
  const { classId, date, records } = req.body;

  const allowed = await canAccessClass(req.user, classId);
  if (!allowed) {
    throw new ApiError(403, 'You are not assigned to this class.');
  }

  const attendance = await Attendance.findOneAndUpdate(
    { classId, date },
    {
      classId,
      date,
      markedBy: req.user._id,
      records,
    },
    { new: true, upsert: true, runValidators: true }
  ).populate('records.studentId', 'firstName lastName admissionNumber');

  res.status(200).json({
    success: true,
    attendance,
  });
});

const getClassAttendance = asyncHandler(async (req, res) => {
  const { classId, date } = req.query;
  if (!classId || !date) {
    throw new ApiError(400, 'classId and date (YYYY-MM-DD) query parameters are required.');
  }

  const allowed = await canAccessClass(req.user, classId);
  if (!allowed) {
    throw new ApiError(403, 'Access denied to attendance for this class.');
  }

  const attendance = await Attendance.findOne({ classId, date })
    .populate('records.studentId', 'firstName lastName admissionNumber')
    .populate('markedBy', 'name');

  res.status(200).json({
    success: true,
    attendance,
  });
});

const getStudentAttendance = asyncHandler(async (req, res) => {
  const student = await Student.findById(req.params.studentId);
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }

  const allowed = await canAccessStudent(req.user, student);
  if (!allowed) {
    throw new ApiError(403, 'Access denied to this student attendance history.');
  }

  const sheets = await Attendance.find({ 'records.studentId': student._id })
    .sort({ date: -1 })
    .lean();

  const history = [];
  let present = 0;
  let absent = 0;
  let late = 0;

  sheets.forEach((sheet) => {
    const rec = sheet.records.find((r) => r.studentId.toString() === student._id.toString());
    if (rec) {
      history.push({
        date: sheet.date,
        status: rec.status,
        note: rec.note || '',
      });
      if (rec.status === 'present') present += 1;
      else if (rec.status === 'absent') absent += 1;
      else if (rec.status === 'late') late += 1;
    }
  });

  const totalDays = history.length;
  const attendanceRate =
    totalDays > 0 ? Math.round(((present + late) / totalDays) * 100) : null;

  res.status(200).json({
    success: true,
    summary: {
      totalDays,
      present,
      absent,
      late,
      attendanceRate,
    },
    history,
  });
});

module.exports = {
  markAttendance,
  getClassAttendance,
  getStudentAttendance,
};
