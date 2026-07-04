import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import jobService from '../services/jobService';
import { JobCardSkeleton } from '../components/LoadingSkeleton';
import { Search, MapPin, DollarSign, Calendar, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { Link } from 'react-router-dom';

const Jobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  // Filter States
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [workSetting, setWorkSetting] = useState(searchParams.get('workSetting') || '');
  const [employmentType, setEmploymentType] = useState(searchParams.get('employmentType') || '');
  const [experience, setExperience] = useState(searchParams.get('experience') || '');
  const [datePosted, setDatePosted] = useState(searchParams.get('datePosted') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'latest');

  const fetchJobs = async (resetList = false) => {
    setLoading(true);
    try {
      const activePage = resetList ? 1 : page;
      const filters = {
        keyword,
        workSetting,
        employmentType,
        experience,
        datePosted,
        sort,
        page: activePage,
        limit: 6,
      };

      const res = await jobService.getJobs(filters);
      if (res.success) {
        if (resetList) {
          setJobs(res.data);
        } else {
          setJobs((prev) => [...prev, ...res.data]);
        }
        setTotal(res.total);
        // Check if there is next page
        setHasMore(!!res.pagination.next);
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  // Sync params with states on load
  useEffect(() => {
    fetchJobs(true);
  }, [searchParams]);

  const handleApplyFilters = (e) => {
    if (e) e.preventDefault();
    setPage(1);

    const params = {};
    if (keyword) params.keyword = keyword;
    if (workSetting) params.workSetting = workSetting;
    if (employmentType) params.employmentType = employmentType;
    if (experience) params.experience = experience;
    if (datePosted) params.datePosted = datePosted;
    if (sort) params.sort = sort;

    setSearchParams(params);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      setPage((p) => p + 1);
    }
  };

  // Trigger load more fetch when page updates (if not page 1)
  useEffect(() => {
    if (page > 1) {
      fetchJobs(false);
    }
  }, [page]);

  const resetFilters = () => {
    setKeyword('');
    setWorkSetting('');
    setEmploymentType('');
    setExperience('');
    setDatePosted('');
    setSort('latest');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        
        {/* Filters Sidebar */}
        <aside className="w-full lg:w-1/4 shrink-0">
          <div className="card-premium p-6 sticky top-20 bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-slate-800 mb-6">
              <h2 className="font-extrabold text-lg flex items-center gap-2 dark:text-white">
                <SlidersHorizontal className="h-5 w-5 text-blue-500" />
                Filters
              </h2>
              <button
                onClick={resetFilters}
                className="text-xs font-semibold text-rose-500 hover:underline"
              >
                Clear All
              </button>
            </div>

            <form onSubmit={handleApplyFilters} className="space-y-5">
              {/* Keyword Search */}
              <div>
                <label className="input-label">Keywords</label>
                <div className="relative">
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Title or skill..."
                    className="input-field pl-10 py-2.5"
                  />
                  <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-gray-400" />
                </div>
              </div>

              {/* Work Setting */}
              <div>
                <label className="input-label">Work Setting</label>
                <select
                  value={workSetting}
                  onChange={(e) => setWorkSetting(e.target.value)}
                  className="input-field py-2.5"
                >
                  <option value="">All Settings</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="onsite">Onsite</option>
                </select>
              </div>

              {/* Employment Type */}
              <div>
                <label className="input-label">Employment Type</label>
                <select
                  value={employmentType}
                  onChange={(e) => setEmploymentType(e.target.value)}
                  className="input-field py-2.5"
                >
                  <option value="">All Types</option>
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </select>
              </div>

              {/* Max Experience */}
              <div>
                <label className="input-label">Max Experience (Years)</label>
                <input
                  type="number"
                  min="0"
                  max="15"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  placeholder="e.g. 3"
                  className="input-field py-2.5"
                />
              </div>

              {/* Date Posted */}
              <div>
                <label className="input-label">Date Posted</label>
                <select
                  value={datePosted}
                  onChange={(e) => setDatePosted(e.target.value)}
                  className="input-field py-2.5"
                >
                  <option value="">Anytime</option>
                  <option value="24h">Past 24 hours</option>
                  <option value="week">Past week</option>
                  <option value="month">Past month</option>
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="input-label">Sort By</label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="input-field py-2.5"
                >
                  <option value="latest">Latest</option>
                  <option value="highestSalary">Highest Salary</option>
                  <option value="oldest">Oldest</option>
                </select>
              </div>

              <button type="submit" className="w-full btn-primary py-3">
                Apply Filters
              </button>
            </form>
          </div>
        </aside>

        {/* Listings Content */}
        <section className="flex-1 space-y-6">
          <div className="flex justify-between items-center mb-2">
            <p className="text-sm font-semibold text-gray-550 dark:text-gray-400">
              Showing <span className="text-gray-900 dark:text-white font-extrabold">{jobs.length}</span> of {total} listings
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {jobs.map((job) => (
              <div
                key={job._id}
                className="card-premium flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex space-x-3.5">
                      <img
                        src={job.company?.logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=80&q=80'}
                        alt={job.company?.name || 'Company logo'}
                        className="w-12 h-12 rounded-xl object-cover border border-gray-100 dark:border-slate-800"
                      />
                      <div>
                        <h3 className="font-extrabold text-base text-gray-900 dark:text-white line-clamp-1 hover:text-blue-600 transition-colors">
                          <Link to={`/jobs/${job._id}`}>{job.title}</Link>
                        </h3>
                        <p className="text-xs font-bold text-gray-400 mt-0.5">{job.company?.name}</p>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 line-clamp-2 leading-relaxed">
                    {job.description}
                  </p>

                  {/* Skills tags */}
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {job.skillsRequired.slice(0, 3).map((skill, index) => (
                      <span
                        key={index}
                        className="text-[10px] px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 font-semibold"
                      >
                        {skill}
                      </span>
                    ))}
                    {job.skillsRequired.length > 3 && (
                      <span className="text-[10px] px-2 py-0.5 rounded text-gray-400">
                        +{job.skillsRequired.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-4 mt-6 border-t border-gray-50 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 gap-3">
                    <span className="flex items-center gap-1 font-semibold">
                      <MapPin className="h-3.5 w-3.5 text-blue-500" />
                      {job.company?.location || 'Remote'}
                    </span>
                    <span className="flex items-center gap-1 font-semibold">
                      <DollarSign className="h-3.5 w-3.5 text-blue-500" />
                      {job.salary}
                    </span>
                  </div>

                  <Link
                    to={`/jobs/${job._id}`}
                    className="text-xs px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center gap-1 shadow-sm transition-all"
                  >
                    <span>Details</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}

            {loading && Array.from({ length: 4 }).map((_, idx) => <JobCardSkeleton key={idx} />)}
          </div>

          {/* Empty State */}
          {!loading && jobs.length === 0 && (
            <div className="text-center py-16 bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-3xl">
              <p className="text-lg font-bold text-gray-800 dark:text-white">No jobs found matching filters</p>
              <p className="text-xs text-gray-400 mt-1">Try updating your keywords or setting adjustments.</p>
              <button
                onClick={resetFilters}
                className="mt-4 px-4 py-2 bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-blue-400 font-bold rounded-xl hover:bg-blue-100 transition-colors"
              >
                Reset Filters
              </button>
            </div>
          )}

          {/* Load More Button */}
          {hasMore && !loading && (
            <div className="flex justify-center pt-6">
              <button
                onClick={handleLoadMore}
                className="btn-secondary px-8 py-3 font-bold border border-gray-200 dark:border-slate-800"
              >
                Load More Jobs
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Jobs;
export { Jobs };
