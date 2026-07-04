import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Search, Briefcase, Users, Building2, CheckCircle2, ArrowRight,
  ChevronDown, HelpCircle, Star, Award, UserRound, ShieldCheck, Sparkles
} from 'lucide-react';
import jobService from '../services/jobService';
import { JobCardSkeleton } from '../components/LoadingSkeleton';

const Home = () => {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [latestJobs, setLatestJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFaq, setActiveFaq] = useState(null);

  useEffect(() => {
    const fetchLatestJobs = async () => {
      try {
        const res = await jobService.getJobs({ limit: 3 });
        if (res.success) {
          setLatestJobs(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLatestJobs();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/jobs?keyword=${keyword}`);
  };

  const stats = [
    { label: 'Active Jobs', value: '1,250+', icon: Briefcase, color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/40' },
    { label: 'Hired Talents', value: '4,800+', icon: Users, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40' },
    { label: 'Verified Partners', value: '320+', icon: Building2, color: 'text-violet-500 bg-violet-50 dark:bg-violet-950/40' },
    { label: 'Success Match Rate', value: '94%', icon: Award, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' },
  ];

  const steps = [
    { title: 'Create Account', desc: 'Sign up as a Candidate or Employer to kickstart your journey.', step: '01' },
    { title: 'Build Profile', desc: 'Add your skills, work history, and upload your PDF resume.', step: '02' },
    { title: 'Match & Apply', desc: 'Find relevant listings backed by our simple keyword AI matching.', step: '03' },
  ];

  const userFrames = [
    {
      role: 'Candidate',
      title: 'Career Profile',
      desc: 'Track applications, polish your resume, and follow saved jobs from a focused candidate workspace.',
      icon: UserRound,
      accent: 'from-sky-500 to-cyan-400',
      glow: 'shadow-sky-500/20',
      bg: 'bg-sky-50 dark:bg-sky-950/20',
      text: 'text-sky-600 dark:text-sky-300',
      metrics: ['Resume ready', 'Smart matches', 'Saved jobs'],
    },
    {
      role: 'Employer',
      title: 'Hiring Studio',
      desc: 'Post roles, review applicants, and manage company details with a polished recruiter view.',
      icon: Briefcase,
      accent: 'from-emerald-500 to-teal-400',
      glow: 'shadow-emerald-500/20',
      bg: 'bg-emerald-50 dark:bg-emerald-950/20',
      text: 'text-emerald-600 dark:text-emerald-300',
      metrics: ['Open roles', 'Applicants', 'Company page'],
    },
    {
      role: 'Admin',
      title: 'Control Center',
      desc: 'Monitor accounts, job activity, and platform health from a clean administrative dashboard.',
      icon: ShieldCheck,
      accent: 'from-amber-500 to-rose-400',
      glow: 'shadow-amber-500/20',
      bg: 'bg-amber-50 dark:bg-amber-950/20',
      text: 'text-amber-600 dark:text-amber-300',
      metrics: ['User audit', 'Job review', 'Platform stats'],
    },
  ];

  const faqs = [
    { q: 'How does the AI Resume Match score work?', a: 'Our algorithm performs simple keyword overlaps between the skills listed on your candidate profile and the requirements specified by the employer on the job post. This gives employers a fast score to identify high-quality applicants.' },
    { q: 'Can I upload files locally?', a: 'Yes. Our platform supports local file uploads out-of-the-box as a fallback if cloud storage APIs are unconfigured, making it extremely portable for local validation.' },
    { q: 'Is there role-based access control?', a: 'Absolutely. Candidates, Employers, and System Administrators all have customized dashboards, security guards, and distinct platform controls.' },
  ];

  return (
    <div className="relative overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-16 pb-20 lg:pt-24 lg:pb-28 bg-gradient-to-b from-blue-50/40 via-transparent to-transparent dark:from-slate-900/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6 max-w-3xl mx-auto"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
              <Star className="h-3.5 w-3.5 fill-current" /> Leading Job Hunting Hub
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight">
              Discover Your{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                Dream Tech Role
              </span>{' '}
              Today
            </h1>
            <p className="text-lg text-gray-550 dark:text-gray-400 max-w-2xl mx-auto">
              Find openings, track status updates in real-time, and let our keyword matching AI guide your application towards success.
            </p>

            {/* Search Input Box */}
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto p-2 rounded-2xl bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800/80 shadow-lg shadow-gray-100/40 dark:shadow-none"
            >
              <div className="flex-1 flex items-center px-3 gap-2">
                <Search className="h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Job title, keywords, or skills..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="w-full py-2.5 bg-transparent border-none outline-none focus:ring-0 dark:text-white"
                />
              </div>
              <button type="submit" className="btn-primary py-3 px-6 flex items-center justify-center gap-2">
                <span>Find Openings</span>
                <ArrowRight className="h-4.5 w-4.5" />
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Live Statistics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-xl shadow-gray-200/20 dark:shadow-none">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 p-3">
                <div className={`p-3 rounded-2xl ${stat.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-2xl font-extrabold dark:text-white">{stat.value}</h3>
                  <p className="text-xs text-gray-400 dark:text-gray-400 font-semibold">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Latest Jobs Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight dark:text-white">Latest Tech Openings</h2>
            <p className="text-sm text-gray-550 dark:text-gray-400 mt-1">Explore recently listed job opportunities</p>
          </div>
          <Link to="/jobs" className="mt-4 sm:mt-0 flex items-center gap-1.5 text-blue-600 font-bold hover:underline">
            <span>View All Jobs</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 3 }).map((_, idx) => <JobCardSkeleton key={idx} />)
          ) : latestJobs.length === 0 ? (
            <div className="col-span-3 text-center py-10 bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-3xl">
              <p className="text-gray-500">No jobs listed yet. Make sure to run the seed script!</p>
            </div>
          ) : (
            latestJobs.map((job) => (
              <motion.div
                key={job._id}
                whileHover={{ y: -4 }}
                className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/60 rounded-2xl p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <img
                      src={job.company?.logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=80&q=80'}
                      alt={job.company?.name || 'Company logo'}
                      className="w-12 h-12 rounded-xl object-cover border border-gray-100 dark:border-slate-800"
                    />
                    <span className="capitalize text-xs px-2.5 py-1 rounded-full font-bold bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400">
                      {job.workSetting}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-lg text-gray-900 dark:text-white mt-4 line-clamp-1">
                    {job.title}
                  </h3>
                  <p className="text-sm font-semibold text-gray-500 mt-1">
                    {job.company?.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-2 line-clamp-2">
                    {job.description}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-gray-50 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-sm font-bold text-gray-800 dark:text-gray-200">
                    {job.salary}
                  </span>
                  <Link
                    to={`/jobs/${job._id}`}
                    className="text-xs px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </section>

      {/* User Frames */}
      <section className="relative bg-white dark:bg-slate-950 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-blue-600 dark:text-blue-300">
                <Sparkles className="h-4 w-4" /> Role Experiences
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight dark:text-white mt-3">
                Three user frames, each built with its own personality
              </h2>
              <p className="text-sm text-gray-550 dark:text-gray-400 mt-2">
                Candidate, Employer, and Admin users get visually distinct spaces that make the interface feel clearer and more premium.
              </p>
            </div>
            <Link to="/register" className="btn-outline inline-flex items-center justify-center gap-2 self-start lg:self-auto">
              <span>Explore Roles</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {userFrames.map((frame, idx) => {
              const Icon = frame.icon;
              return (
                <motion.div
                  key={frame.role}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  whileHover={{ y: -6 }}
                  className="group relative overflow-hidden rounded-3xl border border-gray-100 dark:border-slate-800 bg-gray-50/60 dark:bg-slate-900/70 p-2 shadow-sm transition-all duration-300 hover:shadow-xl dark:hover:shadow-black/20"
                >
                  <div className={`absolute inset-x-6 top-0 h-24 rounded-full bg-gradient-to-r ${frame.accent} blur-3xl opacity-15 group-hover:opacity-25 transition-opacity`} />
                  <div className="relative rounded-[1.25rem] bg-white dark:bg-slate-950 border border-white dark:border-slate-800 p-6 min-h-[350px] flex flex-col">
                    <div className="flex items-center justify-between gap-4">
                      <div className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${frame.accent} ${frame.glow} shadow-lg flex items-center justify-center text-white`}>
                        <Icon className="h-8 w-8" />
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${frame.bg} ${frame.text}`}>
                        {frame.role}
                      </span>
                    </div>

                    <div className="mt-8">
                      <h3 className="text-xl font-extrabold text-gray-950 dark:text-white">
                        {frame.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-gray-550 dark:text-gray-400">
                        {frame.desc}
                      </p>
                    </div>

                    <div className="mt-8 space-y-3">
                      {frame.metrics.map((metric) => (
                        <div
                          key={metric}
                          className="flex items-center justify-between rounded-2xl border border-gray-100 dark:border-slate-800 bg-gray-50/80 dark:bg-slate-900/80 px-4 py-3"
                        >
                          <span className="text-sm font-bold text-gray-700 dark:text-gray-200">{metric}</span>
                          <CheckCircle2 className={`h-4.5 w-4.5 ${frame.text}`} />
                        </div>
                      ))}
                    </div>

                    <div className="mt-auto pt-8">
                      <div className={`h-1.5 rounded-full bg-gradient-to-r ${frame.accent}`} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 dark:bg-slate-900/30 py-20 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight dark:text-white">How HireStream Works</h2>
          <p className="text-sm text-gray-450 dark:text-gray-400 mt-1 max-w-md mx-auto">
            Get set up and applying in three easy steps
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            {steps.map((step, idx) => (
              <div key={idx} className="relative p-8 rounded-3xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800/80 text-left">
                <span className="absolute top-4 right-6 font-extrabold text-4xl text-blue-100 dark:text-slate-800">
                  {step.step}
                </span>
                <h3 className="font-extrabold text-lg text-gray-900 dark:text-white mb-2 mt-4">
                  {step.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-extrabold text-center tracking-tight dark:text-white mb-10">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="border border-gray-150 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-900"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                type="button"
                className="w-full px-6 py-4 flex items-center justify-between text-left font-bold text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-850"
              >
                <span className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-blue-500 shrink-0" />
                  {faq.q}
                </span>
                <ChevronDown
                  className={`h-5 w-5 text-gray-400 shrink-0 transition-transform ${
                    activeFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {activeFaq === idx && (
                <div className="px-6 py-4 bg-gray-50/50 dark:bg-slate-950/20 border-t border-gray-100 dark:border-slate-800 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
export { Home };


