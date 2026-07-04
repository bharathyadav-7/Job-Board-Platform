const Company = require('../models/Company');
const ErrorResponse = require('../utils/errorHandler');
const asyncHandler = require('../middlewares/asyncHandler');

// @desc    Get all companies
// @route   GET /api/companies
// @access  Public
exports.getCompanies = asyncHandler(async (req, res, next) => {
  const companies = await Company.find().populate('employer', 'name email');
  res.status(200).json({
    success: true,
    count: companies.length,
    data: companies,
  });
});

// @desc    Get single company
// @route   GET /api/companies/:id
// @access  Public
exports.getCompany = asyncHandler(async (req, res, next) => {
  const company = await Company.findById(req.params.id).populate('employer', 'name email');

  if (!company) {
    return next(new ErrorResponse(`Company not found with id of ${req.params.id}`, 404));
  }

  res.status(200).json({
    success: true,
    data: company,
  });
});

// @desc    Create company profile
// @route   POST /api/companies
// @access  Private (Employer only)
exports.createCompany = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'employer' && req.user.role !== 'admin') {
    return next(new ErrorResponse('Only employers can create a company profile', 403));
  }

  // Check if employer already has a company registered
  const existingCompany = await Company.findOne({ employer: req.user.id });
  if (existingCompany) {
    return next(new ErrorResponse('Employer already has a company registered. Please update the existing one.', 400));
  }

  // Attach logo if uploaded via multer
  if (req.fileUrl) {
    req.body.logo = req.fileUrl;
  }

  req.body.employer = req.user.id;

  const company = await Company.create(req.body);

  res.status(201).json({
    success: true,
    data: company,
  });
});

// @desc    Update company profile
// @route   PUT /api/companies/:id
// @access  Private (Employer owner or Admin)
exports.updateCompany = asyncHandler(async (req, res, next) => {
  let company = await Company.findById(req.params.id);

  if (!company) {
    return next(new ErrorResponse(`Company not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is company owner or admin
  if (company.employer.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.id} is not authorized to update this company`, 401));
  }

  // Attach logo if uploaded via multer
  if (req.fileUrl) {
    req.body.logo = req.fileUrl;
  }

  company = await Company.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: company,
  });
});

// @desc    Approve/Verify company status
// @route   PATCH /api/companies/:id/verify
// @access  Private (Admin only)
exports.verifyCompany = asyncHandler(async (req, res, next) => {
  let company = await Company.findById(req.params.id);

  if (!company) {
    return next(new ErrorResponse(`Company not found with id of ${req.params.id}`, 404));
  }

  const { isVerified } = req.body;

  company.isVerified = isVerified;
  await company.save();

  res.status(200).json({
    success: true,
    data: company,
  });
});
