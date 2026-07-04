import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import companyService from '../../services/companyService';
import { 
  Users, Briefcase, Building2, FileText, CheckCircle, 
  Trash2, ShieldCheck, ShieldAlert, Check, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import { StatsCardSkeleton, TableSkeleton } from '../../components/LoadingSkeleton';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');

  // Lists
  const [usersList, setUsersList] = useState([]);
  const [jobsList, setJobsList] = useState([]);
  const [companiesList, setCompaniesList] = useState([]);
  const [listLoading, setListLoading] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load system metrics');
    }
  };

  const fetchListData = async () => {
    setListLoading(true);
    try {
      if (activeTab === 'users') {
        const res = await api.get('/dashboard/users');
        if (res.data.success) {
          setUsersList(res.data.data);
        }
      } else if (activeTab === 'jobs') {
        const res = await api.get('/jobs?status=active'); // Active jobs
        if (res.data.success) {
          setJobsList(res.data); // Job array is in res.data (Vite returns array directly or inside data)
        }
      } else if (activeTab === 'companies') {
        const res = await companyService.getCompanies();
        if (res.success) {
          setCompaniesList(res.data);
        }
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load list details');
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setLoading(true);
      await fetchStats();
      setLoading(false);
    };
    initData();
  }, []);

  useEffect(() => {
    fetchListData();
  }, [activeTab]);

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This will also remove associated profiles, jobs, and applications.')) return;
    try {
      const res = await api.delete(`/dashboard/users/${userId}`);
      if (res.data.success) {
        toast.success('User deleted successfully');
        setUsersList((prev) => prev.filter((u) => u._id !== userId));
        fetchStats();
      }
    } catch (err) {
      toast.error('Failed to delete user');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job listing?')) return;
    try {
      const res = await api.delete(`/jobs/${jobId}`);
      if (res.data.success) {
        toast.success('Job listing deleted');
        setJobsList((prev) => prev.filter((j) => j._id !== jobId));
        fetchStats();
      }
    } catch (err) {
      toast.error('Failed to delete job listing');
    }
  };

  const handleVerifyCompany = async (companyId, currentStatus) => {
    try {
      const res = await companyService.verifyCompany(companyId, !currentStatus);
      if (res.success) {
        toast.success(currentStatus ? 'Company verification revoked' : 'Company verified successfully!');
        setCompaniesList((prev) =>
          prev.map((c) => (c._id === companyId ? { ...c, isVerified: !currentStatus } : c))
        );
        fetchStats();
      }
    } catch (err) {
      toast.error('Failed to update company verification status');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
          <StatsCardSkeleton />
        </div>
        <div className="h-64 bg-gray-200 rounded-3xl"></div>
      </div>
    );
  }

  const { totalCandidates, totalEmployers, totalJobs, totalApplications, totalCompanies, pendingVerifications } = stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex justify-between items-center pb-4 border-b border-gray-150 dark:border-slate-800">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight dark:text-white">Admin Control Panel</h1>
          <p className="text-sm text-gray-550 dark:text-gray-400 mt-1">Audit user credentials, jobs, and verified companies</p>
        </div>
        <button
          onClick={() => {
            fetchStats();
            fetchListData();
          }}
          className="p-2.5 rounded-xl border border-gray-200 dark:border-slate-800 text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-850"
          title="Refresh statistics"
        >
          <RefreshCw className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* System Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="card-premium flex items-center justify-between p-5 bg-white dark:bg-slate-900 border">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Candidates</span>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">{totalCandidates}</h3>
          </div>
          <div className="p-3 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 rounded-2xl">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="card-premium flex items-center justify-between p-5 bg-white dark:bg-slate-900 border">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Employers</span>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">{totalEmployers}</h3>
          </div>
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 rounded-2xl">
            <Users className="h-6 w-6" />
          </div>
        </div>

        <div className="card-premium flex items-center justify-between p-5 bg-white dark:bg-slate-900 border">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Active Jobs</span>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">{totalJobs}</h3>
          </div>
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-650 dark:text-emerald-400 rounded-2xl">
            <Briefcase className="h-6 w-6" />
          </div>
        </div>

        <div className="card-premium flex items-center justify-between p-5 bg-white dark:bg-slate-900 border">
          <div>
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Applications</span>
            <h3 className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">{totalApplications}</h3>
          </div>
          <div className="p-3 bg-violet-50 dark:bg-violet-950/40 text-violet-650 dark:text-violet-450 rounded-2xl">
            <FileText className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Tabs list */}
      <div className="card-premium p-6 bg-white dark:bg-slate-900 border space-y-6">
        
        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-100 dark:border-slate-800 pb-2.5 gap-2">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'users'
                ? 'bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-blue-450'
                : 'text-gray-450 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Accounts ({usersList.length})
          </button>
          <button
            onClick={() => setActiveTab('jobs')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'jobs'
                ? 'bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-blue-450'
                : 'text-gray-450 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Active Jobs ({jobsList.length})
          </button>
          <button
            onClick={() => setActiveTab('companies')}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'companies'
                ? 'bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-blue-450'
                : 'text-gray-450 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            Companies ({companiesList.length})
            {pendingVerifications > 0 && (
              <span className="ml-1.5 px-2 py-0.5 rounded-full text-[9px] bg-amber-100 text-amber-800 dark:bg-amber-950/20 dark:text-amber-400">
                {pendingVerifications} Pending
              </span>
            )}
          </button>
        </div>

        {/* Dynamic content rendering */}
        {listLoading ? (
          <TableSkeleton rows={4} />
        ) : (
          <div className="overflow-x-auto">
            {/* Accounts Table */}
            {activeTab === 'users' && (
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-150 dark:border-slate-800 text-gray-400 text-xs font-semibold uppercase">
                    <th className="pb-3 pl-2">Name</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Role</th>
                    <th className="pb-3 text-right pr-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-850">
                  {usersList.map((usr) => (
                    <tr key={usr._id} className="hover:bg-gray-50/50 dark:hover:bg-slate-850/20">
                      <td className="py-3.5 pl-2 font-bold text-gray-800 dark:text-gray-205">{usr.name}</td>
                      <td className="py-3.5 font-semibold">{usr.email}</td>
                      <td className="py-3.5 capitalize font-medium text-xs">{usr.role}</td>
                      <td className="py-3.5 text-right pr-2">
                        {usr.role !== 'admin' && (
                          <button
                            onClick={() => handleDeleteUser(usr._id)}
                            className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500"
                            title="Delete User Account"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Jobs Table */}
            {activeTab === 'jobs' && (
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-150 dark:border-slate-800 text-gray-400 text-xs font-semibold uppercase">
                    <th className="pb-3 pl-2">Job Title</th>
                    <th className="pb-3">Company</th>
                    <th className="pb-3">Salary</th>
                    <th className="pb-3 text-right pr-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-850">
                  {jobsList.map((jb) => (
                    <tr key={jb._id} className="hover:bg-gray-50/50 dark:hover:bg-slate-850/20">
                      <td className="py-3.5 pl-2 font-bold text-gray-800 dark:text-gray-205">{jb.title}</td>
                      <td className="py-3.5 font-semibold">{jb.company?.name || 'Unknown'}</td>
                      <td className="py-3.5 font-medium text-xs">{jb.salary}</td>
                      <td className="py-3.5 text-right pr-2">
                        <button
                          onClick={() => handleDeleteJob(jb._id)}
                          className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500"
                          title="Delete Listing"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Companies Table */}
            {activeTab === 'companies' && (
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-gray-150 dark:border-slate-800 text-gray-400 text-xs font-semibold uppercase">
                    <th className="pb-3 pl-2">Company</th>
                    <th className="pb-3">HQ Location</th>
                    <th className="pb-3">Verification</th>
                    <th className="pb-3 text-right pr-2">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-slate-850">
                  {companiesList.map((comp) => (
                    <tr key={comp._id} className="hover:bg-gray-50/50 dark:hover:bg-slate-850/20">
                      <td className="py-3.5 pl-2 font-bold text-gray-800 dark:text-gray-205 flex items-center gap-2">
                        <img src={comp.logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=80&q=80'} className="h-7 w-7 rounded object-cover" />
                        <span>{comp.name}</span>
                      </td>
                      <td className="py-3.5 font-semibold text-xs">{comp.location}</td>
                      <td className="py-3.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          comp.isVerified 
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400' 
                            : 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400'
                        }`}>
                          {comp.isVerified ? 'Verified' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-3.5 text-right pr-2">
                        <button
                          onClick={() => handleVerifyCompany(comp._id, comp.isVerified)}
                          className={`p-1.5 rounded text-xs font-bold flex items-center gap-1.5 ml-auto ${
                            comp.isVerified 
                              ? 'bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-slate-800 dark:text-amber-400' 
                              : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-slate-800 dark:text-emerald-400'
                          }`}
                        >
                          {comp.isVerified ? (
                            <>
                              <ShieldAlert className="h-3.5 w-3.5" />
                              <span>Revoke</span>
                            </>
                          ) : (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Approve</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
export { AdminDashboard };
