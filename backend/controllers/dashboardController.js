const User = require('../models/User');
const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');
const SavedJob = require('../models/SavedJob');
const CandidateProfile = require('../models/CandidateProfile');
const asyncHandler = require('../middlewares/asyncHandler');
const ErrorResponse = require('../utils/errorHandler');

// @desc    Get dashboard statistics based on role
// @route   GET /api/dashboard/stats
// @access  Private
exports.getDashboardStats = asyncHandler(async (req, res, next) => {
  const { role, id } = req.user;

  if (role === 'candidate') {
    // 1. Total Applied Jobs
    const totalApplied = await Application.countDocuments({ candidate: id });

    // 2. Saved Jobs
    const totalSaved = await SavedJob.countDocuments({ user: id });

    // 3. Status Breakdown
    const applications = await Application.find({ candidate: id });
    const statusBreakdown = {
      applied: 0,
      'under-review': 0,
      'interview-scheduled': 0,
      rejected: 0,
      selected: 0,
    };

    applications.forEach((app) => {
      if (statusBreakdown[app.status] !== undefined) {
        statusBreakdown[app.status]++;
      }
    });

    // 4. Recent Applications
    const recentApplications = await Application.find({ candidate: id })
      .populate({
        path: 'job',
        select: 'title salary workSetting employmentType company',
        populate: { path: 'company', select: 'name logo' },
      })
      .sort('-createdAt')
      .limit(5);

    // 5. Job Recommendations (based on skills match)
    const profile = await CandidateProfile.findOne({ user: id });
    let recommendedJobs = [];
    
    if (profile && profile.skills && profile.skills.length > 0) {
      // Find active jobs that require any of the candidate's skills
      recommendedJobs = await Job.find({
        status: 'active',
        skillsRequired: { $in: profile.skills.map((s) => new RegExp(s, 'i')) },
      })
        .populate('company', 'name logo location')
        .limit(4);
    } else {
      // Fallback: Show latest jobs
      recommendedJobs = await Job.find({ status: 'active' })
        .populate('company', 'name logo location')
        .sort('-createdAt')
        .limit(4);
    }

    return res.status(200).json({
      success: true,
      data: {
        totalApplied,
        totalSaved,
        statusBreakdown,
        recentApplications,
        recommendedJobs,
      },
    });
  }

  if (role === 'employer') {
    // 1. Jobs posted by employer
    const totalJobs = await Job.countDocuments({ employer: id });
    const activeJobs = await Job.countDocuments({ employer: id, status: 'active' });
    const closedJobs = await Job.countDocuments({ employer: id, status: 'closed' });

    // 2. Applications for employer's jobs
    const jobs = await Job.find({ employer: id });
    const jobIds = jobs.map((job) => job._id);

    const totalApplications = await Application.countDocuments({ job: { $in: jobIds } });
    const hiredCandidates = await Application.countDocuments({
      job: { $in: jobIds },
      status: 'selected',
    });

    // 3. Applications per Job Breakdown (for charts)
    const jobBreakdown = [];
    for (const job of jobs) {
      const count = await Application.countDocuments({ job: job._id });
      jobBreakdown.push({
        _id: job._id,
        title: job.title,
        applicationsCount: count,
        views: job.views || 0,
        status: job.status,
      });
    }

    // 4. Monthly Applications Trend (mock/actual aggregation)
    const trendAggregation = await Application.aggregate([
      { $match: { job: { $in: jobIds } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const applicationsTrend = trendAggregation.map((t) => ({
      month: t._id,
      applications: t.count,
    }));

    return res.status(200).json({
      success: true,
      data: {
        totalJobs,
        activeJobs,
        closedJobs,
        totalApplications,
        hiredCandidates,
        jobBreakdown,
        applicationsTrend,
      },
    });
  }

  if (role === 'admin') {
    // System stats
    const totalCandidates = await User.countDocuments({ role: 'candidate' });
    const totalEmployers = await User.countDocuments({ role: 'employer' });
    const totalJobsCount = await Job.countDocuments();
    const totalApplicationsCount = await Application.countDocuments();
    const totalCompaniesCount = await Company.countDocuments();
    const pendingVerifications = await Company.countDocuments({ isVerified: false });

    // Growth stats (Users registered over past 6 months)
    const userGrowth = await User.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 6 },
    ]);

    const jobGrowth = await Job.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 6 },
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalCandidates,
        totalEmployers,
        totalJobs: totalJobsCount,
        totalApplications: totalApplicationsCount,
        totalCompanies: totalCompaniesCount,
        pendingVerifications,
        userGrowth: userGrowth.map((ug) => ({ month: ug._id, users: ug.count })),
        jobGrowth: jobGrowth.map((jg) => ({ month: jg._id, jobs: jg.count })),
      },
    });
  }

  return next(new ErrorResponse('Invalid role', 400));
});

// Admin management APIs
// @desc    Get all users for management
// @route   GET /api/dashboard/users
// @access  Private (Admin only)
exports.getUsers = asyncHandler(async (req, res, next) => {
  const users = await User.find().sort('-createdAt');
  res.status(200).json({
    success: true,
    count: users.length,
    data: users,
  });
});

// @desc    Delete user
// @route   DELETE /api/dashboard/users/:id
// @access  Private (Admin only)
exports.deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  // Delete matching profiles
  if (user.role === 'candidate') {
    await CandidateProfile.findOneAndDelete({ user: user._id });
    await Application.deleteMany({ candidate: user._id });
  } else if (user.role === 'employer') {
    const company = await Company.findOne({ employer: user._id });
    if (company) {
      await Job.deleteMany({ company: company._id });
      await company.deleteOne();
    }
  }

  await user.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});
