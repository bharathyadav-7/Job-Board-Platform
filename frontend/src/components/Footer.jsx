import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Mail, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Footer = () => {
  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    toast.success('Thank you for subscribing to our newsletter!');
    e.target.reset();
  };

  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-gray-100 dark:border-slate-800/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2.5">
              <div className="h-9 w-9 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <Briefcase className="h-5 w-5" />
              </div>
              <span className="font-extrabold text-lg text-gray-900 dark:text-white">
                HireStream
              </span>
            </Link>
            <p className="text-sm text-gray-550 dark:text-gray-400">
              Modern talent hiring and job matching platform connecting top candidates with high-growth companies.
            </p>
          </div>

          {/* Links: Candidates */}
          <div>
            <h4 className="text-sm font-bold text-gray-800 dark:text-gray-250 uppercase tracking-wider mb-4">
              For Candidates
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/jobs" className="text-gray-550 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400">
                  Search Jobs
                </Link>
              </li>
              <li>
                <Link to="/candidate/dashboard" className="text-gray-550 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400">
                  Applied Jobs
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-gray-550 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400">
                  Register Profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Links: Employers */}
          <div>
            <h4 className="text-sm font-bold text-gray-800 dark:text-gray-250 uppercase tracking-wider mb-4">
              For Employers
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/employer/dashboard" className="text-gray-550 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400">
                  Employer Dashboard
                </Link>
              </li>
              <li>
                <Link to="/employer/dashboard" className="text-gray-550 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400">
                  Post a Job
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-gray-550 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400">
                  Hiring Resources
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Signup */}
          <div>
            <h4 className="text-sm font-bold text-gray-800 dark:text-gray-250 uppercase tracking-wider mb-4">
              Stay Updated
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
              Subscribe to get the latest tech openings delivered directly to your inbox.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
              <input
                type="email"
                required
                placeholder="email@example.com"
                className="w-full text-xs px-3 py-2 border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-900 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent dark:text-white"
              />
              <button
                type="submit"
                className="p-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center shadow-sm"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-gray-100 dark:border-slate-800/80 mt-10 pt-6 flex flex-col md:flex-row justify-between items-center text-xs text-gray-400 dark:text-gray-500">
          <p>© {new Date().getFullYear()} HireStream Platform. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
