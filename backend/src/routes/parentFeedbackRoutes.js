const express = require('express');
const { body } = require('express-validator');
const {
  listParentFeedback,
  createParentFeedback,
  deleteParentFeedback,
} = require('../controllers/parentFeedbackController');
const { PARENT_MOODS } = require('../models/ParentFeedback');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', authorizeRoles('admin', 'teacher', 'parent'), listParentFeedback);

router.post(
  '/',
  authorizeRoles('parent', 'admin'),
  [
    body('studentId').notEmpty().withMessage('studentId is required'),
    body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('date must be YYYY-MM-DD'),
    body('mood').optional().isIn(PARENT_MOODS).withMessage('Invalid mood value'),
    body('feedback').trim().notEmpty().withMessage('Feedback message is required'),
    validateRequest,
  ],
  createParentFeedback
);

router.delete('/:id', authorizeRoles('parent', 'admin'), deleteParentFeedback);

module.exports = router;
