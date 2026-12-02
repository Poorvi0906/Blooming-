const express = require('express');
const {
  getStudentAnalytics,
  getClassAnalytics,
  getOverviewAnalytics,
} = require('../controllers/analyticsController');
const protect = require('../middleware/authMiddleware');
const authorizeRoles = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);

router.get('/overview', authorizeRoles('admin'), getOverviewAnalytics);
router.get('/class/:classId', authorizeRoles('admin', 'teacher'), getClassAnalytics);
router.get('/student/:studentId', authorizeRoles('admin', 'teacher', 'parent'), getStudentAnalytics);

module.exports = router;
