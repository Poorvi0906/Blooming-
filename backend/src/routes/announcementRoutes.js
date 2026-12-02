const express = require('express');
const { body } = require('express-validator');
const {
  listAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
} = require('../controllers/announcementController');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', listAnnouncements);

router.post(
  '/',
  authorizeRoles('admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('message').trim().notEmpty().withMessage('Message is required'),
    body('targetAudience')
      .optional()
      .isIn(['all', 'teachers', 'parents'])
      .withMessage('Invalid targetAudience'),
    body('priority').optional().isIn(['normal', 'important']).withMessage('Invalid priority'),
    validateRequest,
  ],
  createAnnouncement
);

router.delete('/:id', authorizeRoles('admin'), deleteAnnouncement);

module.exports = router;
