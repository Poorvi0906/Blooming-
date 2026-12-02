const express = require('express');
const { body } = require('express-validator');
const {
  listActivitySessions,
  createActivitySession,
  getStudentActivitySessions,
} = require('../controllers/activityController');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', authorizeRoles('admin', 'teacher'), listActivitySessions);

router.post(
  '/',
  authorizeRoles('admin', 'teacher'),
  [
    body('activityId').notEmpty().withMessage('activityId is required'),
    body('classId').notEmpty().withMessage('classId is required'),
    body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('date must be YYYY-MM-DD'),
    validateRequest,
  ],
  createActivitySession
);

router.get('/student/:studentId', authorizeRoles('admin', 'teacher', 'parent'), getStudentActivitySessions);

module.exports = router;
