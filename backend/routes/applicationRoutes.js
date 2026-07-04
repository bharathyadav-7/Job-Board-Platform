const express = require('express');
const {
  applyToJob,
  getCandidateApplications,
  getJobApplicants,
  updateApplicationStatus,
  withdrawApplication,
} = require('../controllers/applicationController');

const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', protect, applyToJob);
router.get('/candidate', protect, getCandidateApplications);
router.get('/job/:jobId', protect, getJobApplicants);
router.patch('/:id/status', protect, updateApplicationStatus);
router.delete('/:id', protect, withdrawApplication);

module.exports = router;
