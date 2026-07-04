const express = require('express');
const {
  saveJob,
  unsaveJob,
  getSavedJobs,
} = require('../controllers/savedJobsController');

const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/:jobId', protect, saveJob);
router.delete('/:jobId', protect, unsaveJob);
router.get('/', protect, getSavedJobs);

module.exports = router;
