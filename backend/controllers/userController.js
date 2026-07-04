const User = require('../models/User');
const CandidateProfile = require('../models/CandidateProfile');
const Company = require('../models/Company');
const ErrorResponse = require('../utils/errorHandler');
const asyncHandler = require('../middlewares/asyncHandler');

// @desc    Get current user profile
// @route   GET /api/users/profile
// @access  Private
exports.getProfile = asyncHandler(async (req, res, next) => {
  let profileData = {};

  if (req.user.role === 'candidate') {
    let profile = await CandidateProfile.findOne({ user: req.user.id }).populate('user', 'name email role');
    if (!profile) {
      // Create profile on-the-fly if missing
      profile = await CandidateProfile.create({ user: req.user.id });
    }
    profileData = profile;
  } else if (req.user.role === 'employer') {
    const user = await User.findById(req.user.id);
    const company = await Company.findOne({ employer: req.user.id });
    profileData = {
      user,
      company: company || null,
    };
  } else {
    // Admin
    const user = await User.findById(req.user.id);
    profileData = { user };
  }

  res.status(200).json({
    success: true,
    data: profileData,
  });
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
exports.updateProfile = asyncHandler(async (req, res, next) => {
  const { name } = req.body;

  // Update user name in User collection if provided
  if (name) {
    await User.findByIdAndUpdate(req.user.id, { name });
  }

  if (req.user.role === 'candidate') {
    const { skills, education, experience, socials } = req.body;

    let profile = await CandidateProfile.findOne({ user: req.user.id });
    if (!profile) {
      profile = new CandidateProfile({ user: req.user.id });
    }

    // Parse structures if sent as JSON strings from multipart form
    if (skills) {
      profile.skills = Array.isArray(skills) ? skills : JSON.parse(skills);
    }
    if (education) {
      profile.education = Array.isArray(education) ? education : JSON.parse(education);
    }
    if (experience) {
      profile.experience = Array.isArray(experience) ? experience : JSON.parse(experience);
    }
    if (socials) {
      profile.socials = typeof socials === 'object' ? socials : JSON.parse(socials);
    }

    await profile.save();
    
    // Return populated profile
    const updatedProfile = await CandidateProfile.findOne({ user: req.user.id }).populate('user', 'name email role');
    return res.status(200).json({
      success: true,
      data: updatedProfile,
    });
  }

  // If Employer or Admin, return updated User details
  const updatedUser = await User.findById(req.user.id);
  res.status(200).json({
    success: true,
    data: { user: updatedUser },
  });
});

// @desc    Upload candidate resume
// @route   POST /api/users/profile/resume
// @access  Private (Candidate only)
exports.uploadResume = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('Only candidates can upload resumes', 403));
  }

  if (!req.fileUrl) {
    return next(new ErrorResponse('Please upload a file', 400));
  }

  const profile = await CandidateProfile.findOne({ user: req.user.id });
  if (!profile) {
    return next(new ErrorResponse('Profile not found', 404));
  }

  profile.resume = req.fileUrl;
  profile.resumeName = req.fileName || req.file.originalname;
  await profile.save();

  res.status(200).json({
    success: true,
    data: profile,
  });
});

// @desc    Upload candidate photo
// @route   POST /api/users/profile/photo
// @access  Private (Candidate only)
exports.uploadPhoto = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('Only candidates can upload photos', 403));
  }

  if (!req.fileUrl) {
    return next(new ErrorResponse('Please upload a file', 400));
  }

  const profile = await CandidateProfile.findOne({ user: req.user.id });
  if (!profile) {
    return next(new ErrorResponse('Profile not found', 404));
  }

  profile.photo = req.fileUrl;
  await profile.save();

  res.status(200).json({
    success: true,
    data: profile,
  });
});
