const express = require('express');
const {
  getCompanies,
  getCompany,
  createCompany,
  updateCompany,
  verifyCompany,
} = require('../controllers/companyController');

const { protect, authorize } = require('../middlewares/authMiddleware');
const { upload, handleUpload } = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.get('/', getCompanies);
router.get('/:id', getCompany);

// Protected routes
router.post(
  '/',
  protect,
  upload.single('logo'),
  handleUpload('logo'),
  createCompany
);

router.put(
  '/:id',
  protect,
  upload.single('logo'),
  handleUpload('logo'),
  updateCompany
);

router.patch('/:id/verify', protect, authorize('admin'), verifyCompany);

module.exports = router;
