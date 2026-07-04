import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import jobService from '../services/jobService';
import companyService from '../services/companyService';
import applicationService from '../services/applicationService';
import api from '../services/api';
import { 
  MapPin, DollarSign, Calendar, ShieldCheck, Heart, 
  Send, Sparkles, AlertCircle, Bookmark, ArrowLeft
} from 'lucide-react';
import toast from 'react-hot-toast';

const JobDetails = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // App states
  const [isSaved, setIsSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [submittingApp, setSubmittingApp] = useState(false);

  // AI Matching states
  const [matchScore, setMatchScore] = useState(0);
  const [matchedSkills, setMatchedSkills] = useState([]);
  const [missingSkills, setMissingSkills] = useState([]);

  useEffect(() => {
    const loadJobDetails = async () => {
      try {
        // Fetch Job Details
        const jobRes = await jobService.getJobDetails(id);
        if (jobRes.success) {
          setJob(jobRes.data);
        }

        if (isAuthenticated && user?.role === 'candidate') {
          // Fetch candidate profile to compute AI match
          const profileRes = await api.get('/users/profile');
          if (profileRes.data.success) {
            const candidateProfile = profileRes.data.data;
            setProfile(candidateProfile);

            // Compute AI Match percentage
            if (candidateProfile && candidateProfile.skills) {
              const reqSkills = jobRes.data.skillsRequired.map((s) => s.toLowerCase().trim());
              const candSkills = candidateProfile.skills.map((s) => s.toLowerCase().trim());
              
              const matched = [];
              const missing = [];

              reqSkills.forEach((skill) => {
                if (candSkills.includes(skill)) {
                  matched.push(skill);
                } else {
                  missing.push(skill);
                }
              });

              const score = reqSkills.length > 0 
                ? Math.round((matched.length / reqSkills.length) * 100) 
                : 100;

              setMatchScore(score);
              setMatchedSkills(matched);
              setMissingSkills(missing);
            }

            // Check if job already saved
            const savedRes = await api.get('/saved-jobs');
            const isJobSaved = savedRes.data.data.some((saved) => saved.job?._id === id);
            setIsSaved(isJobSaved);

            // Check if already applied
            const appliedRes = await api.get('/applications/candidate');
            const isApplied = appliedRes.data.data.some((app) => app.job?._id === id);
            setHasApplied(isApplied);
          }
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load job details');
      } finally {
        setLoading(false);
      }
    };

    loadJobDetails();
  }, [id, isAuthenticated, user]);

  const handleSaveJob = async () => {
    if (!isAuthenticated) {
      toast.error('Please log in to save jobs');
      return navigate('/login');
    }

    try {
      if (isSaved) {
        await api.delete(`/saved-jobs/${id}`);
        setIsSaved(false);
        toast.success('Job removed from bookmarks');
      } else {
        await api.post(`/saved-jobs/${id}`);
        setIsSaved(true);
        toast.success('Job bookmarked successfully');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to bookmark job');
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    if (!profile?.resume) {
      toast.error('Please build your profile and upload a resume first');
      setApplyModalOpen(false);
      return navigate('/candidate/dashboard');
    }

    setSubmittingApp(true);
    try {
      const res = await applicationService.applyToJob(id, coverLetter);
      if (res.success) {
        toast.success('Application submitted successfully!');
        setHasApplied(true);
        setApplyModalOpen(false);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit application');
    } finally {
      setSubmittingApp(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 animate-pulse space-y-6">
        <div className="h-8 w-1/3 bg-gray-200 dark:bg-slate-800 rounded"></div>
        <div className="h-28 bg-gray-200 dark:bg-slate-800 rounded-2xl"></div>
        <div className="h-40 bg-gray-200 dark:bg-slate-800 rounded-2xl"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold dark:text-white">Job opening not found</h2>
        <Link to="/jobs" className="text-blue-500 font-semibold hover:underline mt-2 inline-block">
          Go back to search
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back link */}
      <Link to="/jobs" className="inline-flex items-center text-sm font-semibold text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4 mr-1.5" />
        Back to listings
      </Link>

      {/* Main card */}
      <div className="card-premium p-6 sm:p-8 bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-2xl shadow-sm space-y-6">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <div className="flex items-start space-x-4">
            <img
              src={job.company?.logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=80&q=80'}
              alt={job.company?.name}
              className="w-16 h-16 rounded-2xl object-cover border border-gray-100 dark:border-slate-850 shadow-sm"
            />
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white leading-tight">
                {job.title}
              </h1>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="text-sm font-bold text-gray-600 dark:text-gray-300">
                  {job.company?.name}
                </span>
                {job.company?.isVerified && (
                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400">
                    <ShieldCheck className="h-3 w-3" /> Verified Partner
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          {user?.role !== 'employer' && user?.role !== 'admin' && (
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={handleSaveJob}
                className={`p-3 rounded-xl border border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-850 transition-colors ${
                  isSaved ? 'text-rose-500 border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/20' : 'text-gray-500'
                }`}
                title={isSaved ? 'Remove bookmark' : 'Bookmark Job'}
              >
                <Heart className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
              </button>

              {hasApplied ? (
                <button
                  disabled
                  className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 font-bold text-sm cursor-not-allowed"
                >
                  Applied
                </button>
              ) : job.status === 'closed' ? (
                <button
                  disabled
                  className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-gray-100 text-gray-500 dark:bg-slate-800 dark:text-gray-400 font-bold text-sm cursor-not-allowed"
                >
                  Job Closed
                </button>
              ) : (
                <button
                  onClick={() => {
                    if (!isAuthenticated) return navigate('/login');
                    setApplyModalOpen(true);
                  }}
                  className="flex-1 sm:flex-none btn-primary py-3 px-6 text-sm flex items-center justify-center gap-2"
                >
                  <span>Apply Now</span>
                  <Send className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Metadata Details */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-t border-b border-gray-100 dark:border-slate-800">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Salary Range</span>
            <p className="font-extrabold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
              <DollarSign className="h-4.5 w-4.5 text-blue-500 shrink-0" />
              {job.salary}
            </p>
          </div>
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Work Setting</span>
            <p className="font-extrabold text-gray-800 dark:text-gray-200 capitalize flex items-center gap-1.5">
              <MapPin className="h-4.5 w-4.5 text-blue-500 shrink-0" />
              {job.workSetting}
            </p>
          </div>
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Employment Type</span>
            <p className="font-extrabold text-gray-800 dark:text-gray-200 capitalize">
              {job.employmentType}
            </p>
          </div>
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Min Experience</span>
            <p className="font-extrabold text-gray-800 dark:text-gray-200">
              {job.experience} {job.experience === 1 ? 'Year' : 'Years'}
            </p>
          </div>
        </div>

        {/* AI Resume Match Card */}
        {isAuthenticated && user?.role === 'candidate' && (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-slate-850 dark:to-slate-800/40 border border-blue-100/50 dark:border-slate-800 flex flex-col md:flex-row items-center gap-6">
            
            {/* Match Circle Gauge */}
            <div className="relative h-20 w-20 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-gray-200 dark:text-slate-800"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-blue-550 dark:text-blue-500"
                  strokeWidth="3.5"
                  strokeDasharray={`${matchScore}, 100`}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-base font-extrabold text-gray-800 dark:text-white">
                  {matchScore}%
                </span>
                <span className="block text-[8px] font-bold text-gray-400 uppercase">Match</span>
              </div>
            </div>

            {/* Match feedback text */}
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-1 text-sm font-extrabold text-blue-600 dark:text-blue-400">
                <Sparkles className="h-4.5 w-4.5" />
                AI Resume Match Score
              </div>
              <p className="text-xs text-gray-550 dark:text-gray-450 leading-relaxed">
                Matched against the required skills: <strong>{job.skillsRequired.join(', ')}</strong>. Update your profile skills to boost matches!
              </p>

              {/* Keyword highlight breakdown */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {matchedSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-[9px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 font-bold border border-emerald-100/40"
                  >
                    Matched: {skill}
                  </span>
                ))}
                {missingSkills.map((skill, idx) => (
                  <span
                    key={idx}
                    className="text-[9px] px-2 py-0.5 rounded bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 font-bold border border-rose-100/40"
                  >
                    Missing: {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Job Details Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">Job Description</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line">
            {job.description}
          </p>
        </div>

        {/* Responsibilities list */}
        {job.responsibilities && job.responsibilities.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">Key Responsibilities</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              {job.responsibilities.map((resp, idx) => (
                <li key={idx} className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {resp}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Benefits list */}
        {job.benefits && job.benefits.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">What We Offer</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              {job.benefits.map((benefit, idx) => (
                <li key={idx} className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {benefit}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Apply Modal popup */}
      {applyModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg shadow-2xl p-6 relative">
            <h3 className="font-extrabold text-lg text-gray-900 dark:text-white mb-2">
              Apply for {job.title}
            </h3>
            <p className="text-xs text-gray-450 dark:text-gray-400 mb-4">
              Your profile resume (<span className="underline">{profile?.resumeName || 'CV'}</span>) will be submitted automatically.
            </p>

            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div>
                <label className="input-label">Cover Letter / Pitch (Optional)</label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Introduce yourself and explain why you're a great fit..."
                  rows="4"
                  className="input-field py-2"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyModalOpen(false)}
                  className="flex-1 btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingApp}
                  className="flex-1 btn-primary flex items-center justify-center gap-1.5"
                >
                  {submittingApp ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      <span>Submit Application</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobDetails;
export { JobDetails };
