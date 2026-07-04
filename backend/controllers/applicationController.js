const Application = require('../models/Application');
const Job = require('../models/Job');
const CandidateProfile = require('../models/CandidateProfile');
const Notification = require('../models/Notification');
const ErrorResponse = require('../utils/errorHandler');
const asyncHandler = require('../middlewares/asyncHandler');
const sendEmail = require('../utils/sendEmail');
const { calculateMatchScore } = require('../utils/aiMatcher');

// @desc    Apply for a job
// @route   POST /api/applications
// @access  Private (Candidate only)
exports.applyToJob = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('Only candidates can apply to jobs', 403));
  }

  const { jobId, coverLetter } = req.body;

  // Verify job exists
  const job = await Job.findById(jobId).populate('company', 'name');
  if (!job) {
    return next(new ErrorResponse('Job not found', 404));
  }

  if (job.status !== 'active') {
    return next(new ErrorResponse('This job is no longer active', 400));
  }

  // Check if already applied
  const alreadyApplied = await Application.findOne({
    job: jobId,
    candidate: req.user.id,
  });
  if (alreadyApplied) {
    return next(new ErrorResponse('You have already applied to this job', 400));
  }

  // Get candidate profile
  const profile = await CandidateProfile.findOne({ user: req.user.id });
  if (!profile || !profile.resume) {
    return next(new ErrorResponse('Please build your profile and upload a resume before applying', 400));
  }

  // Create application
  const application = await Application.create({
    job: jobId,
    candidate: req.user.id,
    resume: profile.resume,
    coverLetter: coverLetter || '',
  });

  // Create notification for employer
  await Notification.create({
    user: job.employer,
    title: 'New Job Application',
    message: `${req.user.name} applied for "${job.title}"`,
    type: 'info',
  });

  // Send confirmation email to candidate
  try {
    await sendEmail({
      email: req.user.email,
      subject: `Application Submitted: ${job.title}`,
      message: `Hi ${req.user.name},\n\nYour application for "${job.title}" at "${job.company.name}" has been successfully submitted! You can track your application status in your candidate dashboard.`,
      html: `
        <h3>Application Received!</h3>
        <p>Hi ${req.user.name},</p>
        <p>Your application for <strong>${job.title}</strong> at <strong>${job.company.name}</strong> has been successfully received.</p>
        <p>You can track the progress of your application on your dashboard.</p>
        <br/>
        <p>Best regards,<br/>Job Board Team</p>
      `,
    });
  } catch (emailErr) {
    console.error('Failed to send application confirmation email:', emailErr.message);
  }

  res.status(201).json({
    success: true,
    data: application,
  });
});

// @desc    Get candidate's applications
// @route   GET /api/applications/candidate
// @access  Private (Candidate only)
exports.getCandidateApplications = asyncHandler(async (req, res, next) => {
  if (req.user.role !== 'candidate') {
    return next(new ErrorResponse('Only candidates can view their applications', 403));
  }

  const applications = await Application.find({ candidate: req.user.id })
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
    count: applications.length,
    data: applications,
  });
});

// @desc    Get applicants for a job
// @route   GET /api/applications/job/:jobId
// @access  Private (Employer owner or Admin)
exports.getJobApplicants = asyncHandler(async (req, res, next) => {
  const job = await Job.findById(req.params.jobId);
  if (!job) {
    return next(new ErrorResponse('Job not found', 404));
  }

  // Make sure user is job owner or admin
  if (job.employer.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to view applicants for this job', 403));
  }

  const applications = await Application.find({ job: req.params.jobId })
    .populate('candidate', 'name email')
    .sort('-createdAt');

  // Enhance each application with AI match score
  const enhancedApplications = [];
  for (const app of applications) {
    const candidateProfile = await CandidateProfile.findOne({ user: app.candidate._id });
    
    let matchAnalysis = { matchScore: 0, matchedKeywords: [], missingKeywords: [] };
    if (candidateProfile) {
      matchAnalysis = calculateMatchScore(candidateProfile, job);
    }

    const appObj = app.toObject();
    appObj.candidateProfile = candidateProfile || null;
    appObj.aiMatch = matchAnalysis;
    enhancedApplications.push(appObj);
  }

  res.status(200).json({
    success: true,
    count: enhancedApplications.length,
    data: enhancedApplications,
  });
});

// @desc    Update application status (shortlist, reject, hire, schedule interview)
// @route   PATCH /api/applications/:id/status
// @access  Private (Employer owner or Admin)
exports.updateApplicationStatus = asyncHandler(async (req, res, next) => {
  const { status, notes } = req.body;

  let application = await Application.findById(req.params.id)
    .populate('job', 'title employer company')
    .populate('candidate', 'name email');

  if (!application) {
    return next(new ErrorResponse('Application not found', 404));
  }

  // Make sure user is job owner or admin
  if (application.job.employer.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(new ErrorResponse('Not authorized to update status', 403));
  }

  if (status) {
    application.status = status;
  }
  if (notes !== undefined) {
    application.notes = notes;
  }

  await application.save();

  // Create notification for candidate
  await Notification.create({
    user: application.candidate._id,
    title: 'Application Status Update',
    message: `Your application status for "${application.job.title}" has been updated to "${status}"`,
    type: 'application_status',
  });

  // Send status update email to candidate
  try {
    const statusLabels = {
      applied: 'Applied',
      'under-review': 'Under Review',
      'interview-scheduled': 'Interview Scheduled',
      rejected: 'Not Selected',
      selected: 'Hired / Selected',
    };

    const statusLabel = statusLabels[status] || status;

    await sendEmail({
      email: application.candidate.email,
      subject: `Application Status Updated: ${application.job.title}`,
      message: `Hi ${application.candidate.name},\n\nYour application status for "${application.job.title}" has been updated to: ${statusLabel}.\n\nNotes from hiring team:\n${notes || 'No additional notes.'}`,
      html: `
        <h3>Application Status Update</h3>
        <p>Hi ${application.candidate.name},</p>
        <p>The status of your application for <strong>${application.job.title}</strong> has changed to:</p>
        <div style="background-color: #f3f4f6; padding: 10px; border-radius: 5px; font-weight: bold; font-size: 16px; margin: 10px 0; color: #1f2937;">
          ${statusLabel}
        </div>
        ${notes ? `<p><strong>Feedback:</strong> ${notes}</p>` : ''}
        <br/>
        <p>Best regards,<br/>Job Board Team</p>
      `,
    });
  } catch (emailErr) {
    console.error('Failed to send status update email:', emailErr.message);
  }

  res.status(200).json({
    success: true,
    data: application,
  });
});

// @desc    Withdraw application
// @route   DELETE /api/applications/:id
// @access  Private (Candidate only)
exports.withdrawApplication = asyncHandler(async (req, res, next) => {
  const application = await Application.findById(req.params.id);

  if (!application) {
    return next(new ErrorResponse('Application not found', 404));
  }

  // Make sure candidate owns the application
  if (application.candidate.toString() !== req.user.id) {
    return next(new ErrorResponse('Not authorized to withdraw this application', 401));
  }

  await application.deleteOne();

  res.status(200).json({
    success: true,
    data: {},
  });
});
