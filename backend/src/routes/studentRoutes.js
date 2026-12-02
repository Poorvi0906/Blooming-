const express = require('express');
const { body } = require('express-validator');
const {
  listStudents,
  getStudentById,
  createStudent,
  updateStudent,
  toggleStudentStatus,
} = require('../controllers/studentController');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', authorizeRoles('admin', 'teacher', 'parent'), listStudents);
router.get('/:id', authorizeRoles('admin', 'teacher', 'parent'), getStudentById);

router.post(
  '/',
  authorizeRoles('admin'),
  [
    body('admissionNumber').trim().notEmpty().withMessage('Admission number is required'),
    body('firstName').trim().notEmpty().withMessage('First name is required'),
    body('lastName').trim().notEmpty().withMessage('Last name is required'),
    body('dateOfBirth').isISO8601().withMessage('Valid date of birth is required'),
    body('gender').isIn(['male', 'female', 'other']).withMessage('Gender must be male, female, or other'),
    validateRequest,
  ],
  createStudent
);

router.put('/:id', authorizeRoles('admin'), updateStudent);
router.patch('/:id/status', authorizeRoles('admin'), toggleStudentStatus);

module.exports = router;
