const express = require('express');
const {
  getDashboardStats,
  getUsers,
  deleteUser,
} = require('../controllers/dashboardController');

const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/stats', protect, getDashboardStats);

// Admin-only management routes
router.get('/users', protect, authorize('admin'), getUsers);
router.delete('/users/:id', protect, authorize('admin'), deleteUser);

module.exports = router;
