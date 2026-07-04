import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-lg space-y-6"
      >
        {/* Animated 404 Number */}
        <div className="relative">
          <h1 className="text-[160px] font-black leading-none bg-clip-text text-transparent bg-gradient-to-br from-blue-600 to-indigo-600 select-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-20 w-20 bg-blue-100 dark:bg-blue-950/30 rounded-full flex items-center justify-center shadow-inner">
              <Search className="h-9 w-9 text-blue-500" />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">
            Page Not Found
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm max-w-sm mx-auto leading-relaxed">
            The page you're looking for doesn't exist or has been moved. Let's get you back on track.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link to="/" className="btn-primary flex items-center gap-2 px-6 py-3">
            <Home className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
          <Link to="/jobs" className="btn-secondary flex items-center gap-2 px-6 py-3">
            <Search className="h-4 w-4" />
            <span>Browse Jobs</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
