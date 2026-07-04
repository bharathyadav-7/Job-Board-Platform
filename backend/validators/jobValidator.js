const { body } = require('express-validator');

exports.jobValidation = [
  body('title', 'Job title is required').notEmpty().trim(),
  body('company', 'Company ID is required').notEmpty().isMongoId(),
  body('salary', 'Salary or salary range is required').notEmpty().trim(),
  body('experience', 'Experience must be a positive integer').optional().isInt({ min: 0 }),
  body('skillsRequired', 'Skills must be an array of strings').isArray(),
  body('skillsRequired.*', 'Skills must be non-empty strings').notEmpty().trim(),
  body('employmentType', 'Employment type must be full-time, part-time, contract, or internship')
    .isIn(['full-time', 'part-time', 'contract', 'internship']),
  body('workSetting', 'Work setting must be remote, hybrid, or onsite')
    .isIn(['remote', 'hybrid', 'onsite']),
  body('description', 'Job description is required').notEmpty(),
  body('deadline', 'Job deadline must be a valid date').isISO8601(),
];
