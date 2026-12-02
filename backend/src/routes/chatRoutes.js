const express = require('express');
const { body } = require('express-validator');
const {
  listChatRooms,
  getClassMessages,
  sendClassMessage,
} = require('../controllers/chatController');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin', 'teacher', 'parent'));

router.get('/rooms', listChatRooms);
router.get('/:classId', getClassMessages);

router.post(
  '/:classId',
  [body('message').trim().notEmpty().withMessage('Message cannot be empty'), validateRequest],
  sendClassMessage
);

module.exports = router;
