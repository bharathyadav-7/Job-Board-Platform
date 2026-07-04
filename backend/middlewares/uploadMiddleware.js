const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

// Ensure local uploads directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer storage configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

// File filter (allow images and PDFs)
const fileFilter = (req, file, cb) => {
  const allowedExtensions = ['.png', '.jpg', '.jpeg', '.pdf'];
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (allowedExtensions.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, JPEG, PNG images and PDF files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 1024 * 1024 * 5, // 5MB limit
  },
});

// Middleware to handle Cloudinary upload or fallback to local path
const handleUpload = (fieldName) => async (req, res, next) => {
  if (!req.file) {
    return next();
  }

  try {
    if (isCloudinaryConfigured()) {
      // Determine folder and resource type based on file extension
      const ext = path.extname(req.file.originalname).toLowerCase();
      const folder = fieldName === 'resume' ? 'job_board/resumes' : 'job_board/logos';
      const resourceType = ext === '.pdf' ? 'raw' : 'image';

      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: folder,
        resource_type: resourceType,
      });

      // Delete the local file after uploading to Cloudinary
      fs.unlinkSync(req.file.path);

      // Attach secure url to req body or req fileUrl
      req.fileUrl = result.secure_url;
      req.fileName = req.file.originalname;
    } else {
      // Local fallback url (Express will serve this static folder)
      req.fileUrl = `/uploads/${req.file.filename}`;
      req.fileName = req.file.originalname;
    }
    next();
  } catch (error) {
    console.error('File upload error:', error);
    next(error);
  }
};

module.exports = {
  upload,
  handleUpload,
};
