const express = require('express');
const { body } = require('express-validator');
const {
  listClasses,
  getClassById,
  createClass,
  updateClass,
  deleteClass,
} = require('../controllers/classController');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', authorizeRoles('admin', 'teacher'), listClasses);
router.get('/:id', authorizeRoles('admin', 'teacher'), getClassById);

router.post(
  '/',
  authorizeRoles('admin'),
  [
    body('name').trim().notEmpty().withMessage('Class name is required'),
    body('ageGroup').trim().notEmpty().withMessage('Age group is required'),
    body('capacity').optional().isInt({ min: 1, max: 100 }).withMessage('Capacity must be 1–100'),
    validateRequest,
  ],
  createClass
);

router.put('/:id', authorizeRoles('admin'), updateClass);
router.delete('/:id', authorizeRoles('admin'), deleteClass);

module.exports = router;
