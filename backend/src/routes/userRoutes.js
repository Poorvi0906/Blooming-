const express = require('express');
const { body } = require('express-validator');
const {
  listUsers,
  createUser,
  updateUser,
  toggleUserStatus,
} = require('../controllers/userController');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/', listUsers);

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').isIn(ROLES).withMessage(`Role must be one of: ${ROLES.join(', ')}`),
    validateRequest,
  ],
  createUser
);

router.put(
  '/:id',
  [body('name').optional().trim().isLength({ min: 2, max: 80 }), validateRequest],
  updateUser
);

router.patch('/:id/status', toggleUserStatus);

module.exports = router;
