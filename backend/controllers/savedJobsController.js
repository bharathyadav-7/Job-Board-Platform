const SavedJob = require('../models/SavedJob');
const Job = require('../models/Job');
const ErrorResponse = require('../utils/errorHandler');
const asyncHandler = require('../middlewares/asyncHandler');

// @desc    Save/Bookmark a job
// @route   POST /api/saved-jobs/:jobId
// @access  Private (Candidate only)
exports.saveJob = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('Only candidates can bookmark jobs', 403));
  }

  // Verify job exists
  const job = await Job.findById(req.params.jobId);
  if (!job) {
    return next(new ErrorResponse('Job not found', 404));
  }

  // Save job
  try {
    const savedJob = await SavedJob.create({
      user: req.user.id,
      job: req.params.jobId,
    });
    res.status(201).json({
      success: true,
      data: savedJob,
    });
  } catch (err) {
    // Unique index catch
    if (err.code === 11000) {
      return next(new ErrorResponse('Job is already saved', 400));
    }
    next(err);
  }
});

// @desc    Remove bookmarked job
// @route   DELETE /api/saved-jobs/:jobId
// @access  Private (Candidate only)
exports.unsaveJob = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('Only candidates can un-bookmark jobs', 403));
  }

  const savedJob = await SavedJob.findOneAndDelete({
    user: req.user.id,
    job: req.params.jobId,
  });

  if (!savedJob) {
    return next(new ErrorResponse('Saved job reference not found', 404));
  }

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Get current user's saved jobs
// @route   GET /api/saved-jobs
// @access  Private (Candidate only)
exports.getSavedJobs = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('Only candidates have saved jobs', 403));
  }

  const saved = await SavedJob.find({ user: req.user.id })
    .populate({
      path: 'job',
      populate: {
        path: 'company',
        select: 'name logo location',
      },
    })
    .sort('-createdAt');

  res.status(200).json({
    success: true,
    count: saved.length,
    data: saved,
  });
});
