const express = require('express');
const { body } = require('express-validator');
const {
  listObservations,
  createObservation,
  updateObservation,
  deleteObservation,
} = require('../controllers/observationController');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { DEVELOPMENTAL_AREAS } = require('../utils/constants');

const router = express.Router();

router.use(protect);

router.get('/', authorizeRoles('admin', 'teacher', 'parent'), listObservations);

router.post(
  '/',
  authorizeRoles('admin', 'teacher'),
  [
    body('studentId').notEmpty().withMessage('studentId is required'),
    body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('date must be YYYY-MM-DD'),
    body('ratings').isArray({ min: 1 }).withMessage('At least one area rating is required'),
    body('ratings.*.area').isIn(DEVELOPMENTAL_AREAS).withMessage('Invalid developmental area'),
    body('ratings.*.level').isInt({ min: 1, max: 4 }).withMessage('Level must be between 1 and 4'),
    body('feedback').trim().notEmpty().withMessage('Teacher feedback is required'),
    validateRequest,
  ],
  createObservation
);

router.put('/:id', authorizeRoles('admin', 'teacher'), updateObservation);
router.delete('/:id', authorizeRoles('admin', 'teacher'), deleteObservation);

module.exports = router;
