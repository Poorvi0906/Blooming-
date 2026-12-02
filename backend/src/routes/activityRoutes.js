const express = require('express');
const { body } = require('express-validator');
const {
  listActivities,
  createActivity,
  updateActivity,
  deleteActivity,
} = require('../controllers/activityController');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ACTIVITY_CATEGORIES, DEVELOPMENTAL_AREAS } = require('../utils/constants');

const router = express.Router();

router.use(protect);

router.get('/', listActivities);

router.post(
  '/',
  authorizeRoles('admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('category').isIn(ACTIVITY_CATEGORIES).withMessage('Valid category is required'),
    body('developmentalAreas')
      .isArray({ min: 1 })
      .withMessage('At least one developmental area is required'),
    body('developmentalAreas.*').isIn(DEVELOPMENTAL_AREAS).withMessage('Invalid developmental area'),
    validateRequest,
  ],
  createActivity
);

router.put('/:id', authorizeRoles('admin'), updateActivity);
router.delete('/:id', authorizeRoles('admin'), deleteActivity);

module.exports = router;
