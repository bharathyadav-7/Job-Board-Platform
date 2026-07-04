import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import applicationService from '../../services/applicationService';
import jobService from '../../services/jobService';
import { ResumePreview } from '../../components/ResumePreview';
import { 
  ArrowLeft, FileText, CheckCircle, Mail, Sparkles, 
  MessageSquare, UserCircle, RefreshCw, Calendar
} from 'lucide-react';
import toast from 'react-hot-toast';

const ApplicantsList = () => {
  const { id } = useParams(); // Job ID

  const [applicants, setApplicants] = useState([]);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  // Resume preview modal states
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewName, setPreviewName] = useState('');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Note updating state
  const [editingNotesId, setEditingNotesId] = useState(null);
  const [notesVal, setNotesVal] = useState('');

  const fetchApplicantsAndJob = async () => {
    try {
      const jobRes = await jobService.getJobDetails(id);
      if (jobRes.success) {
        setJob(jobRes.data);
      }

      const appRes = await applicationService.getJobApplicants(id);
      if (appRes.success) {
        setApplicants(appRes.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load applicant records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplicantsAndJob();
  }, [id]);

  const handleStatusChange = async (appId, newStatus) => {
    try {
      const res = await applicationService.updateApplicationStatus(appId, newStatus);
      if (res.success) {
        toast.success(`Application status updated to ${newStatus}`);
        setApplicants((prev) =>
          prev.map((app) => (app._id === appId ? { ...app, status: newStatus } : app))
        );
      }
    } catch (err) {
      toast.error('Failed to update application status');
    }
  };

  const handleSaveNotes = async (appId) => {
    try {
      const res = await applicationService.updateApplicationStatus(appId, undefined, notesVal);
      if (res.success) {
        toast.success('Notes saved successfully');
        setApplicants((prev) =>
          prev.map((app) => (app._id === appId ? { ...app, notes: notesVal } : app))
        );
        setEditingNotesId(null);
      }
    } catch (err) {
      toast.error('Failed to save notes');
    }
  };

  const handleOpenPreview = (resumeUrl, name) => {
    setPreviewUrl(resumeUrl);
    setPreviewName(`${name}_CV.pdf`);
    setIsPreviewOpen(true);
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16 animate-pulse space-y-6">
        <div className="h-10 w-48 bg-gray-200 dark:bg-slate-800 rounded"></div>
        <div className="h-40 bg-gray-250 dark:bg-slate-850 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back to dashboard */}
      <Link
        to="/employer/dashboard"
        className="inline-flex items-center text-sm font-semibold text-gray-550 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4 mr-1.5" />
        Back to Dashboard
      </Link>

      <div className="flex justify-between items-end border-b border-gray-100 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight dark:text-white">Applicants Directory</h1>
          <p className="text-sm text-gray-550 dark:text-gray-400 mt-1">
            Hiring pool for: <span className="text-gray-900 dark:text-white font-bold">{job?.title}</span>
          </p>
        </div>
        <button
          onClick={fetchApplicantsAndJob}
          className="p-2 rounded-xl border border-gray-200 dark:border-slate-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-850"
          title="Refresh List"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-6">
        {applicants.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-3xl">
            <UserCircle className="h-14 w-14 text-gray-300 mx-auto mb-3" />
            <h3 className="font-extrabold text-base dark:text-white">No applicants yet</h3>
            <p className="text-xs text-gray-400 mt-1">Applications will show here once candidates submit credentials.</p>
          </div>
        ) : (
          applicants.map((app) => (
            <div
              key={app._id}
              className="card-premium p-6 bg-white dark:bg-slate-900 border flex flex-col md:flex-row justify-between gap-6"
            >
              {/* Left Column: Candidate Info */}
              <div className="flex-1 space-y-4">
                <div className="flex items-start gap-4">
                  <img
                    src={
                      app.candidateProfile?.photo ||
                      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
                    }
                    alt={app.candidate?.name}
                    className="w-14 h-14 rounded-full object-cover border border-gray-100 dark:border-slate-800"
                  />
                  <div>
                    <h3 className="font-extrabold text-base text-gray-900 dark:text-white">
                      {app.candidate?.name}
                    </h3>
                    <p className="text-xs text-gray-450 font-medium flex items-center gap-1">
                      <Mail className="h-3 w-3" /> {app.candidate?.email}
                    </p>
                    
                    {/* Education snippet */}
                    {app.candidateProfile?.education?.length > 0 && (
                      <p className="text-[10px] text-gray-400 mt-1 font-semibold">
                        🎓 {app.candidateProfile.education[0].degree} @ {app.candidateProfile.education[0].school}
                      </p>
                    )}
                  </div>
                </div>

                {/* AI Resume Match display */}
                <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50/30 to-indigo-50/30 dark:from-slate-850 dark:to-slate-800/40 border border-blue-100/30 dark:border-slate-800 flex items-center gap-4">
                  <div className="h-11 w-11 rounded-lg bg-blue-600 flex items-center justify-center text-white text-xs font-extrabold shadow">
                    {app.aiMatch?.matchScore}%
                  </div>
                  <div>
                    <span className="text-xs font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                      <Sparkles className="h-3.5 w-3.5 fill-current text-blue-500" />
                      AI Resume Skill Overlap
                    </span>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                      Matched: <strong>{app.aiMatch?.matchedKeywords?.join(', ') || 'None'}</strong>. 
                      Missing: <span className="text-rose-500">{app.aiMatch?.missingKeywords?.join(', ') || 'None'}</span>.
                    </p>
                  </div>
                </div>

                {/* Candidate Pitch / Cover letter */}
                {app.coverLetter && (
                  <div className="text-xs text-gray-600 dark:text-gray-405 leading-relaxed bg-gray-50 dark:bg-slate-950/20 p-3 rounded-xl border border-gray-100 dark:border-slate-800">
                    <span className="font-bold text-gray-800 dark:text-gray-200 block mb-1">Cover Letter Summary</span>
                    {app.coverLetter}
                  </div>
                )}

                {/* Internal notes */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-500 flex items-center gap-1.5">
                      <MessageSquare className="h-4 w-4" /> Hiring Feedback / Notes
                    </span>
                    {editingNotesId !== app._id ? (
                      <button
                        onClick={() => {
                          setEditingNotesId(app._id);
                          setNotesVal(app.notes || '');
                        }}
                        className="text-[10px] text-blue-650 hover:underline font-bold"
                      >
                        {app.notes ? 'Edit Notes' : 'Add Note'}
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleSaveNotes(app._id)}
                          className="text-[10px] text-emerald-600 hover:underline font-bold"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingNotesId(null)}
                          className="text-[10px] text-gray-450 hover:underline font-bold"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                  {editingNotesId === app._id ? (
                    <input
                      type="text"
                      value={notesVal}
                      onChange={(e) => setNotesVal(e.target.value)}
                      className="input-field py-1 text-xs"
                      placeholder="e.g. Cleared round 1 tech. Good communication skills."
                    />
                  ) : (
                    <p className="text-xs text-gray-450 italic pl-1">
                      {app.notes || 'No review notes saved yet.'}
                    </p>
                  )}
                </div>
              </div>

              {/* Right Column: Review Status Controls & Resume Link */}
              <div className="flex flex-col justify-between items-end gap-4 shrink-0 md:w-52">
                <div className="w-full">
                  <label className="input-label text-right md:text-left">Hiring Stage</label>
                  <select
                    value={app.status}
                    onChange={(e) => handleStatusChange(app._id, e.target.value)}
                    className="input-field py-2 text-xs"
                  >
                    <option value="applied">Applied</option>
                    <option value="under-review">Under Review</option>
                    <option value="interview-scheduled">Interview Scheduled</option>
                    <option value="rejected">Reject</option>
                    <option value="selected">Mark Hired</option>
                  </select>
                </div>

                <button
                  onClick={() => handleOpenPreview(app.resume, app.candidate?.name)}
                  className="w-full btn-outline py-2.5 text-xs flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <FileText className="h-4 w-4" />
                  <span>Preview Resume (PDF)</span>
                </button>
              </div>

            </div>
          ))
        )}
      </div>

      {/* Resume Preview Overlay */}
      <ResumePreview
        url={previewUrl}
        resumeName={previewName}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
      />

    </div>
  );
};

export default ApplicantsList;
export { ApplicantsList };
