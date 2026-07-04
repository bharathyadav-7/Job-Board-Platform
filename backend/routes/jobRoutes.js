const express = require('express');
const {
  getJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
  toggleJobStatus,
} = require('../controllers/jobController');

const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', getJobs);
router.get('/:id', getJob);

// Protected routes (Employers and Admins only)
router.post('/', protect, authorize('employer', 'admin'), createJob);
router.put('/:id', protect, authorize('employer', 'admin'), updateJob);
router.delete('/:id', protect, authorize('employer', 'admin'), deleteJob);
router.patch('/:id/status', protect, authorize('employer', 'admin'), toggleJobStatus);

module.exports = router;
