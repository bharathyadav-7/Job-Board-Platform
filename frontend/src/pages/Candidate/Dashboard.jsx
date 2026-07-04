import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Briefcase, Heart, CheckCircle, Clock, AlertTriangle,
  Trash2, Eye, Calendar, Award, ExternalLink, Rocket
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { StatsCardSkeleton } from '../../components/LoadingSkeleton';
import { useAuth } from '../../context/AuthContext';

const CandidateDashboard = () => {
  const { user } = useAuth();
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

  const handleWithdraw = async (appId) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return;
    try {
      const res = await api.delete(`/applications/${appId}`);
      if (res.data.success) {
        toast.success('Application withdrawn successfully');
        fetchDashboardData(); // Refresh metrics
      }
    } catch (err) {
      toast.error('Failed to withdraw application');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
        </div>
        <div className="h-60 bg-gray-200 dark:bg-slate-800 rounded-3xl animate-pulse"></div>
      </div>
    );
  }

  const { totalApplied, totalSaved, statusBreakdown, recentApplications, recommendedJobs } = stats || {};

  const statusLabels = {
    applied: { text: 'Applied', color: 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' },
    'under-review': { text: 'Under Review', color: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' },
    'interview-scheduled': { text: 'Interview Scheduled', color: 'bg-purple-50 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' },
    rejected: { text: 'Not Selected', color: 'bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400' },
    selected: { text: 'Hired / Selected', color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-450' },
  };

  return (
    <div className="space-y-0">
      {/* ═══ HERO BANNER ═══ */}
      <div className="relative w-full h-64 md:h-80 overflow-hidden">
        {/* Background Image */}
        <img
          src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1600&q=80"
          alt="Candidate Dashboard Background"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-indigo-900/70 to-purple-900/60" />
        {/* Floating decorative blobs */}
        <div className="absolute -top-10 -right-10 w-64 h-64 bg-blue-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-10 w-48 h-48 bg-purple-400/20 rounded-full blur-3xl" />
        {/* Content */}
        <div className="relative z-10 h-full flex flex-col justify-center px-6 sm:px-10 lg:px-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-blue-400/30 text-blue-200 text-xs font-semibold px-3 py-1 rounded-full backdrop-blur-sm border border-blue-400/30">
                🎯 Candidate Portal
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight drop-shadow">
              Welcome back, <span className="text-blue-300">{user?.name?.split(' ')[0] || 'Candidate'}</span>!
            </h1>
            <p className="text-blue-100/80 mt-2 text-sm md:text-base max-w-lg">
              Track your applications, discover new opportunities, and accelerate your career journey.
            </p>
            <div className="flex items-center gap-3 mt-4">
              <Link to="/jobs" className="bg-white/20 hover:bg-white/30 text-white text-sm font-medium px-4 py-2 rounded-xl backdrop-blur-sm border border-white/30 transition-all">
                Browse Jobs
              </Link>
              <Link to="/candidate/profile" className="bg-blue-500 hover:bg-blue-400 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all shadow">
                Update Profile
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ═══ MAIN CONTENT ═══ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <div />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="card-premium flex items-center justify-between p-6 bg-white dark:bg-slate-900">
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Applied</span>
              <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">{totalApplied}</h3>
            </div>
            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-2xl">
              <Briefcase className="h-6 w-6" />
            </div>
          </div>

          <div className="card-premium flex items-center justify-between p-6 bg-white dark:bg-slate-900">
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Saved Jobs</span>
              <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">{totalSaved}</h3>
            </div>
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-550 dark:text-rose-400 rounded-2xl">
              <Heart className="h-6 w-6" />
            </div>
          </div>

          <div className="card-premium flex items-center justify-between p-6 bg-white dark:bg-slate-900">
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Hired Status</span>
              <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
                {statusBreakdown?.selected > 0 ? 'Selected' : 'Active'}
              </h3>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-2xl">
              <CheckCircle className="h-6 w-6" />
            </div>
          </div>
        </div>

        {/* Application Status breakdown slider/bar chart */}
        <div className="card-premium p-6 bg-white dark:bg-slate-900 border">
          <h2 className="font-extrabold text-base text-gray-800 dark:text-white mb-6">Application Processing Pipeline</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {Object.entries(statusBreakdown || {}).map(([key, val]) => {
              const label = statusLabels[key] || { text: key, color: 'bg-gray-50 text-gray-600' };
              return (
                <div key={key} className="p-4 rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-950/20 text-center">
                  <span className="text-3xl font-extrabold text-gray-900 dark:text-white">{val}</span>
                  <span className={`block text-[10px] font-extrabold uppercase mt-2 px-2 py-1 rounded-full text-center ${label.color}`}>
                    {label.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Applications Listing */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="font-extrabold text-lg text-gray-800 dark:text-white">Recent Applications</h2>
              <Link to="/jobs" className="text-xs font-bold text-blue-600 hover:underline">Find more jobs</Link>
            </div>

            <div className="space-y-4">
              {recentApplications?.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-gray-200 dark:border-slate-800 rounded-2xl">
                  <p className="text-xs text-gray-400">You haven't applied for any jobs yet.</p>
                </div>
              ) : (
                recentApplications?.map((app) => (
                  <div
                    key={app._id}
                    className="card-premium p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-900 border"
                  >
                    <div className="flex items-start space-x-3.5">
                      <img
                        src={app.job?.company?.logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=80&q=80'}
                        alt={app.job?.company?.name}
                        className="w-11 h-11 rounded-lg object-cover border dark:border-slate-800"
                      />
                      <div>
                        <h4 className="font-extrabold text-sm text-gray-900 dark:text-white line-clamp-1">
                          {app.job?.title || 'Job Opening'}
                        </h4>
                        <p className="text-xs font-bold text-gray-400 mt-0.5">{app.job?.company?.name}</p>
                        <span className="text-[10px] text-gray-400 block mt-1 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Applied: {new Date(app.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                      <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${statusLabels[app.status]?.color || 'bg-gray-100'
                        }`}>
                        {statusLabels[app.status]?.text || app.status}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <Link
                          to={`/jobs/${app.job?._id}`}
                          className="p-2 hover:bg-gray-50 dark:hover:bg-slate-850 rounded-xl text-gray-550 dark:text-gray-400"
                          title="View details"
                        >
                          <Eye className="h-4.5 w-4.5" />
                        </Link>
                        {app.status === 'applied' && (
                          <button
                            onClick={() => handleWithdraw(app._id)}
                            className="p-2 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl text-rose-500"
                            title="Withdraw Application"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recommended Jobs Sidebar */}
          <div className="space-y-6">
            <h2 className="font-extrabold text-lg text-gray-800 dark:text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-blue-500" />
              AI Match Recommendations
            </h2>

            <div className="space-y-4">
              {recommendedJobs?.map((job) => (
                <div
                  key={job._id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-2.5">
                        <img
                          src={job.company?.logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=80&q=80'}
                          alt={job.company?.name}
                          className="w-9 h-9 rounded object-cover"
                        />
                        <div>
                          <h4 className="font-bold text-xs text-gray-900 dark:text-white line-clamp-1">
                            {job.title}
                          </h4>
                          <p className="text-[10px] text-gray-450 font-bold">{job.company?.name}</p>
                        </div>
                      </div>
                    </div>

                    {/* Skills overlaps */}
                    <div className="flex flex-wrap gap-1 mt-3">
                      {(job.skillsRequired || []).slice(0, 3).map((s, idx) => (
                        <span key={idx} className="text-[8px] px-1.5 py-0.5 rounded bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 font-bold">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-50 dark:border-slate-800 flex justify-between items-center text-[10px] text-gray-400 font-semibold">
                    <span>{job.salary}</span>
                    <Link
                      to={`/jobs/${job._id}`}
                      className="text-blue-550 dark:text-blue-450 hover:underline flex items-center"
                    >
                      View <ExternalLink className="h-3 w-3 ml-0.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

};

export default CandidateDashboard;