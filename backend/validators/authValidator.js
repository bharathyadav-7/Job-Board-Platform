const { body } = require('express-validator');

exports.registerValidation = [
  body('name', 'Name is required').notEmpty().trim(),
  body('email', 'Please include a valid email').isEmail().normalizeEmail(),
  body('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
  body('role', 'Role must be candidate, employer, or admin')
    .optional()
    .isIn(['candidate', 'employer', 'admin']),
];

exports.loginValidation = [
  body('email', 'Please include a valid email').isEmail().normalizeEmail(),
  body('password', 'Password is required').exists(),
];

exports.forgotPasswordValidation = [
  body('email', 'Please include a valid email').isEmail().normalizeEmail(),
];

exports.resetPasswordValidation = [
  body('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
];
