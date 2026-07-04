const express = require('express');
const {
  getProfile,
  updateProfile,
  uploadResume,
  uploadPhoto,
} = require('../controllers/userController');

const { protect } = require('../middlewares/authMiddleware');
const { upload, handleUpload } = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);

// File uploads
router.post(
  '/profile/resume',
  protect,
  upload.single('resume'),
  handleUpload('resume'),
  uploadResume
);
router.post(
  '/profile/photo',
  protect,
  upload.single('photo'),
  handleUpload('photo'),
  uploadPhoto
);

module.exports = router;
