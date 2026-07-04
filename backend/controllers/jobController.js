const Job = require('../models/Job');
const Company = require('../models/Company');
const ErrorResponse = require('../utils/errorHandler');
const asyncHandler = require('../middlewares/asyncHandler');

// @desc    Get all jobs (with search, filter, sort, and pagination)
// @route   GET /api/jobs
// @access  Public
exports.getJobs = asyncHandler(async (req, res, next) => {
  let query;

  // Copy req.query
  const reqQuery = { ...req.query };

  // Fields to exclude from matching (handled manually)
  const removeFields = ['select', 'sort', 'page', 'limit', 'keyword', 'skills', 'experience', 'datePosted', 'minSalary'];
  removeFields.forEach((param) => delete reqQuery[param]);

  // Create query object
  let queryObj = { ...reqQuery };

  // 1. Text Search (Keyword)
  if (req.query.keyword) {
    queryObj.$or = [
      { title: { $regex: req.query.keyword, $options: 'i' } },
      { description: { $regex: req.query.keyword, $options: 'i' } },
    ];
  }

  // 2. Skills Filter (comma-separated or array)
  if (req.query.skills) {
    const skillsList = req.query.skills.split(',').map((skill) => skill.trim());
    queryObj.skillsRequired = { $in: skillsList.map((s) => new RegExp(s, 'i')) };
  }

  // 3. Experience Filter (less than or equal to candidate's years)
  if (req.query.experience) {
    queryObj.experience = { $lte: parseInt(req.query.experience) };
  }

  // 4. Date Posted Filter
  if (req.query.datePosted) {
    let dateLimit = new Date();
    if (req.query.datePosted === '24h') {
      dateLimit.setDate(dateLimit.getDate() - 1);
    } else if (req.query.datePosted === 'week') {
      dateLimit.setDate(dateLimit.getDate() - 7);
    } else if (req.query.datePosted === 'month') {
      dateLimit.setMonth(dateLimit.getMonth() - 1);
    }
    queryObj.createdAt = { $gte: dateLimit };
  }

  // Only return active jobs unless requested otherwise (or admin/employer fetching their own)
  if (!queryObj.status) {
    queryObj.status = 'active';
  }

  // Find resources
  query = Job.find(queryObj).populate('company', 'name logo location website isVerified');

  // Sort
  if (req.query.sort) {
    const sortBy = req.query.sort;
    if (sortBy === 'highestSalary') {
      // Sorting by salary. Since salary is a string/range, we sort by salary desc or createdAt
      query = query.sort({ salary: -1, createdAt: -1 });
    } else if (sortBy === 'oldest') {
      query = query.sort('createdAt');
    } else {
      query = query.sort('-createdAt'); // Latest
    }
  } else {
    query = query.sort('-createdAt');
  }

  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await Job.countDocuments(queryObj);

  query = query.skip(startIndex).limit(limit);

  // Executing query
  const jobs = await query;

  // Pagination result
  const pagination = {};

  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit,
    };
  }

  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit,
    };
  }

  res.status(200).json({
    success: true,
    count: jobs.length,
    total,
    pagination,
    data: jobs,
  });
});

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Public
exports.getJob = asyncHandler(async (req, res, next) => {
  const job = await Job.findById(req.params.id)
    .populate('company', 'name logo description website location isVerified')
    .populate('employer', 'name email');

  if (!job) {
    return next(new ErrorResponse(`Job not found with id of ${req.params.id}`, 404));
  }

  // Increment views
  job.views += 1;
  await job.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    data: job,
  });
});

// @desc    Create new job
// @route   POST /api/jobs
// @access  Private (Employer only)
exports.createJob = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'employer' && req.user.role !== 'admin') {
    return next(new ErrorResponse('Only employers can post a job', 403));
  }

  // Add employer ID to request body
  req.body.employer = req.user.id;

  // Fetch company linked to the employer
  const company = await Company.findOne({ employer: req.user.id });
  if (!company) {
    return next(new ErrorResponse('You must register your company profile first before posting jobs', 400));
  }
  
  req.body.company = company._id;

  const job = await Job.create(req.body);

  res.status(201).json({
    success: true,
    data: job,
  });
});

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private (Employer owner or Admin)
exports.updateJob = asyncHandler(async (req, res, next) => {
  let job = await Job.findById(req.params.id);

  if (!job) {
    return next(new ErrorResponse(`Job not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is job owner or admin
  if (job.employer.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.id} is not authorized to update this job`, 401));
  }

  job = await Job.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: job,
  });
});

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private (Employer owner or Admin)
exports.deleteJob = asyncHandler(async (req, res, next) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    return next(new ErrorResponse(`Job not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is job owner or admin
  if (job.employer.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.id} is not authorized to delete this job`, 401));
  }

  await job.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});

// @desc    Toggle Job Status (Close / Reopen Job)
// @route   PATCH /api/jobs/:id/status
// @access  Private (Employer owner or Admin)
exports.toggleJobStatus = asyncHandler(async (req, res, next) => {
  const job = await Job.findById(req.params.id);

  if (!job) {
    return next(new ErrorResponse(`Job not found with id of ${req.params.id}`, 404));
  }

  // Make sure user is job owner or admin
  if (job.employer.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse(`User ${req.user.id} is not authorized to edit this job status`, 401));
  }

  job.status = job.status === 'active' ? 'closed' : 'active';
  await job.save();

  res.status(200).json({
    success: true,
    data: job,
  });
});
