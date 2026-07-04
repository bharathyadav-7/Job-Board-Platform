import React from 'react';
import { X, ExternalLink, Download } from 'lucide-react';

const apiBaseUrl = import.meta.env.VITE_API_URL || '/api';
const backendUrl = import.meta.env.VITE_BACKEND_URL || apiBaseUrl.replace(/\/api\/?$/, '');

const ResumePreview = ({ url, resumeName, isOpen, onClose }) => {
  if (!isOpen || !url) return null;

  // Resolve backend local uploads path vs Cloudinary absolute URLs
  const resolvedUrl = url.startsWith('/') 
    ? `${backendUrl}${url}`
    : url;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl h-[85vh] shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gray-50 dark:bg-slate-850 border-b border-gray-150 dark:border-slate-800 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-gray-800 dark:text-white truncate max-w-md">
              {resumeName || 'Resume Preview'}
            </h3>
            <p className="text-xs text-gray-400 dark:text-gray-400 mt-0.5">
              Reviewing applicant credentials
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <a
              href={resolvedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl text-gray-500 dark:text-gray-450 hover:bg-gray-100 dark:hover:bg-slate-800"
              title="Open in new tab"
            >
              <ExternalLink className="h-5 w-5" />
            </a>
            <a
              href={resolvedUrl}
              download
              className="p-2 rounded-xl text-gray-500 dark:text-gray-450 hover:bg-gray-100 dark:hover:bg-slate-800"
              title="Download File"
            >
              <Download className="h-5 w-5" />
            </a>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-700 dark:hover:text-gray-200"
            >
              <X className="h-5.5 w-5.5" />
            </button>
          </div>
        </div>

        {/* Iframe container */}
        <div className="flex-1 bg-gray-100 dark:bg-slate-950 p-4">
          {url.toLowerCase().endsWith('.pdf') ? (
            <iframe
              src={`${resolvedUrl}#view=FitH`}
              title="Resume Preview"
              className="w-full h-full rounded-xl border border-gray-250 dark:border-slate-800"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center space-y-4">
              <div className="h-16 w-16 bg-blue-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-blue-600">
                📄
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-700 dark:text-gray-200">
                  Preview not available for this file type
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  You can download it or open in a new tab to view.
                </p>
              </div>
              <a href={resolvedUrl} download className="btn-primary flex items-center space-x-2">
                <Download className="h-4.5 w-4.5" />
                <span>Download Resume</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumePreview;
export { ResumePreview };
