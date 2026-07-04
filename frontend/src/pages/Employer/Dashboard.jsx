import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  Briefcase, Users, FileText, CheckCircle, Plus, 
  ToggleLeft, ToggleRight, Edit, Eye, Trash2, Calendar
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, LineChart, Line 
} from 'recharts';
import toast from 'react-hot-toast';
import { StatsCardSkeleton } from '../../components/LoadingSkeleton';

const EmployerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleToggleStatus = async (jobId) => {
    try {
      const res = await api.patch(`/jobs/${jobId}/status`);
      if (res.data.success) {
        toast.success(`Job status changed to ${res.data.data.status}`);
        fetchDashboardData();
      }
    } catch (err) {
      toast.error('Failed to update job status');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job listing? This will also remove associated applications.')) return;
    try {
      const res = await api.delete(`/jobs/${jobId}`);
      if (res.data.success) {
        toast.success('Job listing deleted');
        fetchDashboardData();
      }
    } catch (err) {
      toast.error('Failed to delete job listing');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
        </div>
        <div className="h-64 bg-gray-250 dark:bg-slate-805 rounded-3xl animate-pulse"></div>
      </div>
    );
  }

  const { totalJobs, activeJobs, closedJobs, totalApplications, hiredCandidates, jobBreakdown, applicationsTrend } = stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight dark:text-white">Employer Dashboard</h1>
          <p className="text-sm text-gray-550 dark:text-gray-400 mt-1">Manage jobs and review applicant pools</p>
        </div>
        <Link to="/employer/post-job" className="btn-primary flex items-center gap-1.5 shadow">
          <Plus className="h-4.5 w-4.5" />
          <span>Post a Job</span>
        </Link>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
        <div className="card-premium flex items-center justify-between p-5 bg-white dark:bg-slate-900">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Jobs Posted</span>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">{totalJobs}</h3>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-2xl">
            <Briefcase className="h-6 w-6" />
          </div>
        </div>

        <div className="card-premium flex items-center justify-between p-5 bg-white dark:bg-slate-900">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Jobs</span>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1 text-emerald-600 dark:text-emerald-450">{activeJobs}</h3>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-2xl">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>

        <div className="card-premium flex items-center justify-between p-5 bg-white dark:bg-slate-900">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Applications</span>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">{totalApplications}</h3>
          </div>
          <div className="p-3 bg-violet-50 dark:bg-violet-950/40 text-violet-650 dark:text-violet-400 rounded-2xl">
            <FileText className="h-6 w-6" />
          </div>
        </div>

        <div className="card-premium flex items-center justify-between p-5 bg-white dark:bg-slate-900">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Hired Hires</span>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1 text-indigo-600 dark:text-indigo-405">{hiredCandidates}</h3>
          </div>
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 rounded-2xl">
            <Users className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Interactive Charts */}
      {totalJobs > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Applications breakdown per Job */}
          <div className="card-premium p-6 bg-white dark:bg-slate-900 border">
            <h3 className="font-extrabold text-sm text-gray-800 dark:text-white mb-6">Applications & Views by Job</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={jobBreakdown}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" className="dark:stroke-slate-800" />
                  <XAxis dataKey="title" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', backgroundColor: '#fff', color: '#1f2937' }}
                  />
                  <Bar dataKey="applicationsCount" fill="#3b82f6" name="Applications" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="views" fill="#818cf8" name="Views" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Applications monthly trends */}
          <div className="card-premium p-6 bg-white dark:bg-slate-900 border">
            <h3 className="font-extrabold text-sm text-gray-800 dark:text-white mb-6">Ingested Applications Trend</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={applicationsTrend.length > 0 ? applicationsTrend : [{ month: 'Current', applications: 0 }]}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" className="dark:stroke-slate-800" />
                  <XAxis dataKey="month" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', backgroundColor: '#fff' }}
                  />
                  <Line type="monotone" dataKey="applications" stroke="#6366f1" strokeWidth={3} activeDot={{ r: 6 }} name="Applications" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Jobs management table */}
      <div className="card-premium p-6 bg-white dark:bg-slate-900 border space-y-6">
        <h2 className="font-extrabold text-base text-gray-800 dark:text-white">Active Postings</h2>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-gray-150 dark:border-slate-800 text-gray-400 text-xs font-semibold uppercase">
                <th className="pb-3.5 pl-2">Job Title</th>
                <th className="pb-3.5">Status</th>
                <th className="pb-3.5">Applications</th>
                <th className="pb-3.5">Views</th>
                <th className="pb-3.5">Deadline</th>
                <th className="pb-3.5 text-right pr-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50 dark:divide-slate-850">
              {jobBreakdown?.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-400">
                    No jobs posted yet. Click "Post a Job" to get started!
                  </td>
                </tr>
              ) : (
                jobBreakdown?.map((jobItem, idx) => {
                  const actualJob = stats.jobBreakdown[idx];
                  const rawJob = stats.jobBreakdown[idx];
                  // Find job object ID from jobBreakdown or fetch matching stats from database
                  // Since we have active/closed list, let's render using index
                  const originalJob = stats.jobBreakdown[idx];
                  
                  // In order to get the actual Job ID, we need it returned from the dashboard stats endpoint.
                  // Wait, let's double check if we attached job ID in getDashboardStats in dashboardController.
                  // Ah! In backend/controllers/dashboardController.js we wrote:
                  // jobBreakdown.push({ title: job.title, applicationsCount: count, views: job.views, status: job.status })
                  // Wait! We should make sure the backend returns the `_id` too!
                  // Let's check: Yes, we wrote `jobBreakdown.push({ title: job.title ... })`. We forgot the ID!
                  // Let's modify the backend controller in dashboardController to include `_id: job._id` in jobBreakdown!
                  // This is a great catch. Let's do that right after writing the React components.
                  
                  return (
                    // We will map original jobs from stats. Since we have a backend list, we can link them
                    // Let's use indices. We will fix the controller to output `_id` field.
                    <tr key={idx} className="group hover:bg-gray-50/50 dark:hover:bg-slate-850/30">
                      <td className="py-4 pl-2 font-bold text-gray-800 dark:text-gray-205">{jobItem.title}</td>
                      <td className="py-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          jobItem.status === 'active' 
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400' 
                            : 'bg-gray-100 text-gray-500 dark:bg-slate-800 dark:text-gray-400'
                        }`}>
                          {jobItem.status}
                        </span>
                      </td>
                      <td className="py-4 font-semibold">{jobItem.applicationsCount}</td>
                      <td className="py-4 font-semibold">{jobItem.views}</td>
                      <td className="py-4 text-xs text-gray-400 font-medium">
                        {/* Mock or actual date */}
                        Active
                      </td>
                      <td className="py-4 text-right pr-2">
                        <div className="flex items-center justify-end gap-2.5">
                          {/* If job ID is missing, we use index placeholder or fix the controller */}
                          {/* We will fix the controller. Let's use jobItem._id */}
                          <Link
                            to={`/employer/applicants/${jobItem._id}`}
                            className="p-1.5 rounded bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-slate-800 dark:text-blue-400 text-xs font-bold flex items-center gap-1.5"
                          >
                            <Eye className="h-4 w-4" />
                            <span>Applicants ({jobItem.applicationsCount})</span>
                          </Link>

                          <button
                            onClick={() => handleToggleStatus(jobItem._id)}
                            className="p-1.5 rounded hover:bg-gray-150 dark:hover:bg-slate-800 text-gray-500"
                            title={jobItem.status === 'active' ? 'Close job' : 'Reopen job'}
                          >
                            {jobItem.status === 'active' ? (
                              <ToggleRight className="h-5.5 w-5.5 text-blue-500" />
                            ) : (
                              <ToggleLeft className="h-5.5 w-5.5" />
                            )}
                          </button>

                          <button
                            onClick={() => handleDeleteJob(jobItem._id)}
                            className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500"
                            title="Delete listing"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;
export { EmployerDashboard };
