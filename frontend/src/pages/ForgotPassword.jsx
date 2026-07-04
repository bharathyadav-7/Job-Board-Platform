import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2, ArrowRight, ExternalLink } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post('/auth/forgot-password', { email });
      if (res.data.success) {
        setSubmitted(true);
        // In dev mode the backend returns the reset URL directly (no real SMTP)
        if (res.data.resetUrl) {
          setDevResetUrl(res.data.resetUrl);
        }
        toast.success(res.data.emailSent ? 'Password recovery email sent.' : 'Reset link generated for dev mode.');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit reset request.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md text-center glass-panel p-8 rounded-3xl space-y-6">
          <div className="mx-auto h-12 w-12 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Check Your Email</h2>
            <p className="text-xs text-gray-400 mt-2">
              {devResetUrl
                ? 'No email server is configured yet, so use the development reset link below.'
                : (
                  <>
                    If an account with <strong>{email}</strong> exists, you will receive password recovery instructions shortly.
                  </>
                )}
            </p>
          </div>

          {/* Dev mode: show direct reset link when no real SMTP is configured */}
          {devResetUrl && (
            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-left">
              <p className="text-xs font-bold text-amber-700 dark:text-amber-400 mb-2">
                🛠 Dev Mode — No email server configured
              </p>
              <p className="text-xs text-amber-600 dark:text-amber-500 mb-3">
                Use this link to reset your password directly:
              </p>
              <a
                href={devResetUrl}
                className="flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline break-all"
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                {devResetUrl}
              </a>
            </div>
          )}

          <Link to="/login" className="btn-primary w-full inline-block">
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6 glass-panel p-8 rounded-3xl">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">Reset Password</h2>
          <p className="text-xs text-gray-550 dark:text-gray-400 mt-1.5">
            Enter your email to receive a recovery token
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="input-label">Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                className="input-field pl-10"
              />
              <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-gray-405" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
            ) : (
              <>
                <span>Send Reset Token</span>
                <ArrowRight className="h-4.5 w-4.5" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
export { ForgotPassword };
