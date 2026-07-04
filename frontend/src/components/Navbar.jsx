import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import api from '../services/api';
import { 
  Menu, X, Bell, LogOut, Briefcase, User as UserIcon, 
  Settings, Heart, LayoutDashboard, PlusCircle, CheckSquare 
} from 'lucide-react';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifRef = useRef(null);

  // Close menus on page transition
  useEffect(() => {
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
  }, [location]);

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get('/notifications');
      if (res.data.success) {
        setNotifications(res.data.data);
        setUnreadCount(res.data.data.filter((n) => !n.read).length);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    
    // Poll notifications every 45 seconds for real-time vibe
    let interval;
    if (isAuthenticated) {
      interval = setInterval(fetchNotifications, 45000);
    }
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      const res = await api.patch(`/notifications/${id}/read`);
      if (res.data.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, read: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const getDashboardLink = () => {
    if (user?.role === 'candidate') return '/candidate/dashboard';
    if (user?.role === 'employer') return '/employer/dashboard';
    if (user?.role === 'admin') return '/admin/dashboard';
    return '/';
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-gray-100 dark:border-slate-800/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            {/* Brand Logo */}
            <Link to="/" className="flex items-center space-x-2.5">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <Briefcase className="h-5.5 w-5.5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                HireStream
              </span>
            </Link>

            {/* General Navigation */}
            <div className="hidden md:ml-8 md:flex md:space-x-1.5">
              <Link
                to="/jobs"
                className={`px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                  location.pathname === '/jobs'
                    ? 'bg-blue-50 text-blue-600 dark:bg-slate-800/60 dark:text-blue-400'
                    : 'text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white'
                }`}
              >
                Find Jobs
              </Link>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Dark Mode Toggle */}
            <ThemeToggle />

            {/* Authenticated Controls */}
            {isAuthenticated ? (
              <>
                {/* Notifications Bell */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => setNotificationsOpen(!notificationsOpen)}
                    type="button"
                    className="p-2.5 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 focus:outline-none transition-colors"
                  >
                    <Bell className="h-5.5 w-5.5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                      </span>
                    )}
                  </button>

                  {/* Notifications Dropdown */}
                  {notificationsOpen && (
                    <div className="absolute right-0 mt-3 w-80 max-h-96 overflow-y-auto glass-panel rounded-2xl p-4 shadow-xl z-50">
                      <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-100 dark:border-slate-800">
                        <h3 className="font-bold text-sm text-gray-800 dark:text-white">Notifications</h3>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 font-medium">
                          {unreadCount} New
                        </span>
                      </div>
                      <div className="space-y-2">
                        {notifications.length === 0 ? (
                          <p className="text-center text-xs text-gray-400 dark:text-gray-500 py-6">
                            No notifications yet
                          </p>
                        ) : (
                          notifications.map((notif) => (
                            <div
                              key={notif._id}
                              onClick={() => handleMarkAsRead(notif._id)}
                              className={`p-3 rounded-xl cursor-pointer transition-colors text-left ${
                                notif.read
                                  ? 'hover:bg-gray-50 dark:hover:bg-slate-800/40'
                                  : 'bg-blue-50/50 dark:bg-blue-950/20 border-l-2 border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/30'
                              }`}
                            >
                              <p className="font-bold text-xs text-gray-850 dark:text-gray-100">
                                {notif.title}
                              </p>
                              <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                                {notif.message}
                              </p>
                              <span className="text-[10px] text-gray-400 block mt-1">
                                {new Date(notif.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dashboard Nav Link */}
                <Link
                  to={getDashboardLink()}
                  className="hidden md:flex items-center space-x-1 px-4 py-2 rounded-xl text-sm font-semibold border border-blue-150 hover:bg-gray-50 dark:border-slate-800 dark:hover:bg-slate-850 text-gray-700 dark:text-gray-200 transition-all duration-200"
                >
                  <LayoutDashboard className="h-4.5 w-4.5 mr-1 text-blue-500" />
                  Dashboard
                </Link>

                {/* Logged in User actions */}
                <div className="hidden md:flex items-center space-x-2 border-l border-gray-200 dark:border-slate-800 pl-4">
                  <span className="text-sm font-semibold text-gray-800 dark:text-gray-200 max-w-[120px] truncate">
                    {user?.name}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="p-2.5 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/30 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="hidden md:flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-gray-700 dark:text-gray-200 hover:text-blue-600 dark:hover:text-blue-400 text-sm font-semibold px-4 py-2.5 rounded-xl transition-all"
                >
                  Log In
                </Link>
                <Link to="/register" className="btn-primary">
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <div className="flex md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2.5 rounded-xl text-gray-500 dark:text-gray-455 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-150 dark:border-slate-850 px-4 pt-3 pb-4 space-y-2.5 bg-white dark:bg-slate-950">
          <Link
            to="/jobs"
            className="block px-4 py-3 rounded-xl text-base font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-900"
          >
            Find Jobs
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to={getDashboardLink()}
                className="block px-4 py-3 rounded-xl text-base font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-900"
              >
                Dashboard
              </Link>
              <div className="border-t border-gray-100 dark:border-slate-800 pt-3 flex items-center justify-between px-4">
                <span className="text-base font-bold text-gray-800 dark:text-white">
                  {user?.name}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1.5 text-red-600 dark:text-red-400 font-semibold"
                >
                  <LogOut className="h-5 w-5" />
                  <span>Logout</span>
                </button>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100 dark:border-slate-800">
              <Link
                to="/login"
                className="text-center py-3 rounded-xl border border-gray-200 dark:border-slate-800 text-gray-700 dark:text-gray-200 font-semibold"
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="text-center py-3 rounded-xl bg-blue-600 text-white font-semibold"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
  
