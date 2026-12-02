const express = require('express');
const { body } = require('express-validator');
const {
  markAttendance,
  getClassAttendance,
  getStudentAttendance,
} = require('../controllers/attendanceController');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ATTENDANCE_STATUSES } = require('../utils/constants');

const router = express.Router();

router.use(protect);

router.post(
  '/',
  authorizeRoles('admin', 'teacher'),
  [
    body('classId').notEmpty().withMessage('classId is required'),
    body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('date must be YYYY-MM-DD'),
    body('records').isArray({ min: 1 }).withMessage('Attendance records array is required'),
    body('records.*.studentId').notEmpty().withMessage('studentId is required for each record'),
    body('records.*.status')
      .isIn(ATTENDANCE_STATUSES)
      .withMessage(`status must be ${ATTENDANCE_STATUSES.join(', ')}`),
    validateRequest,
  ],
  markAttendance
);

router.get('/', authorizeRoles('admin', 'teacher'), getClassAttendance);
router.get('/student/:studentId', authorizeRoles('admin', 'teacher', 'parent'), getStudentAttendance);

module.exports = router;
