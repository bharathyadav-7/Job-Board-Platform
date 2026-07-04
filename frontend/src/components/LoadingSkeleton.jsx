import React from 'react';

export const JobCardSkeleton = () => {
  return (
    <div className="card-premium animate-pulse flex flex-col space-y-4">
      <div className="flex justify-between items-start">
        <div className="flex space-x-4">
          <div className="h-12 w-12 rounded-xl bg-gray-200 dark:bg-slate-800"></div>
          <div className="space-y-2">
            <div className="h-4 w-40 bg-gray-200 dark:bg-slate-800 rounded"></div>
            <div className="h-3.5 w-24 bg-gray-200 dark:bg-slate-800 rounded"></div>
          </div>
        </div>
        <div className="h-6 w-16 bg-gray-200 dark:bg-slate-800 rounded-full"></div>
      </div>
      <div className="space-y-2 pt-2">
        <div className="h-3 w-full bg-gray-200 dark:bg-slate-800 rounded"></div>
        <div className="h-3 w-5/6 bg-gray-200 dark:bg-slate-800 rounded"></div>
      </div>
      <div className="flex flex-wrap gap-2 pt-2">
        <div className="h-6 w-16 bg-gray-200 dark:bg-slate-800 rounded-full"></div>
        <div className="h-6 w-20 bg-gray-200 dark:bg-slate-800 rounded-full"></div>
        <div className="h-6 w-14 bg-gray-200 dark:bg-slate-800 rounded-full"></div>
      </div>
      <div className="flex justify-between items-center pt-4 border-t border-gray-50 dark:border-slate-805">
        <div className="h-4.5 w-24 bg-gray-200 dark:bg-slate-800 rounded"></div>
        <div className="h-8 w-24 bg-gray-200 dark:bg-slate-800 rounded-xl"></div>
      </div>
    </div>
  );
};

export const TableSkeleton = ({ rows = 4 }) => {
  return (
    <div className="w-full animate-pulse border border-gray-100 dark:border-slate-800 rounded-2xl overflow-hidden">
      <div className="bg-gray-50 dark:bg-slate-850 h-12 flex items-center px-6 border-b border-gray-100 dark:border-slate-800">
        <div className="h-3 w-1/4 bg-gray-200 dark:bg-slate-800 rounded"></div>
        <div className="h-3 w-1/4 bg-gray-200 dark:bg-slate-800 rounded ml-auto"></div>
      </div>
      <div className="divide-y divide-gray-100 dark:divide-slate-800">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="h-16 flex items-center px-6 space-x-4">
            <div className="h-4 w-1/3 bg-gray-150 dark:bg-slate-800 rounded"></div>
            <div className="h-4 w-1/4 bg-gray-150 dark:bg-slate-800 rounded"></div>
            <div className="h-4 w-1/6 bg-gray-150 dark:bg-slate-800 rounded ml-auto"></div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const StatsCardSkeleton = () => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-2xl p-6 animate-pulse flex items-center justify-between">
      <div className="space-y-2">
        <div className="h-3.5 w-24 bg-gray-200 dark:bg-slate-800 rounded"></div>
        <div className="h-7 w-12 bg-gray-200 dark:bg-slate-800 rounded"></div>
      </div>
      <div className="h-12 w-12 rounded-xl bg-gray-200 dark:bg-slate-800"></div>
    </div>
  );
};
