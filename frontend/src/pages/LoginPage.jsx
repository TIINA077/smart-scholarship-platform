import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogIn, GraduationCap, Eye, EyeOff, KeyRound, X } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { authAPI } from '../services/api';
import { useToast } from '../context/ToastContext';

const LoginPage = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Forgot password modal state
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetStep, setResetStep] = useState(1);
  const [resetEmail, setResetEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [demoCodeHint, setDemoCodeHint] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const fromPath = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({ email, password, requiredRole: 'student' }, rememberMe);
      toast.success('Welcome back! Signed in successfully.');
      navigate(fromPath, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid login credentials.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setResetLoading(true);
    try {
      const { data } = await authAPI.forgotPassword({ email: resetEmail });
      toast.success(data.message);
      if (data.demoResetCode) {
        setDemoCodeHint(data.demoResetCode);
      }
      setResetStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not process reset request.');
    } finally {
      setResetLoading(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e.preventDefault();
    setResetLoading(true);
    try {
      const { data } = await authAPI.resetPassword({
        email: resetEmail,
        code: resetCode,
        newPassword,
      });
      toast.success(data.message);
      setForgotOpen(false);
      setResetStep(1);
      setResetCode('');
      setNewPassword('');
      setDemoCodeHint('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-gradient-to-br from-sky-50 via-white to-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl sm:p-10">
        <div className="mb-7 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-sky-400">
            <GraduationCap className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
            Student Login
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Access your scholarship dashboard, saved grants, and application status.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@smartscholarship.edu"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input-field pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex cursor-pointer items-center gap-2 font-medium text-slate-600">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-sky-500 focus:ring-sky-500"
              />
              Remember me
            </label>

            <button
              type="button"
              onClick={() => {
                setResetEmail(email);
                setForgotOpen(true);
              }}
              className="font-semibold text-sky-600 hover:text-navy-900"
            >
              Forgot password?
            </button>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
            <LogIn className="h-4 w-4" />
            {submitting ? 'Signing In...' : 'Login to Student Portal'}
          </button>
        </form>

        <div className="mt-5 rounded-xl border border-sky-100 bg-sky-50/70 p-3.5 text-xs text-slate-600">
          <span className="font-bold text-navy-900">Demo Student:</span>{' '}
          <code className="text-sky-700">student@smartscholarship.edu</code> /{' '}
          <code className="text-sky-700">Student@123456</code>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">
          New student?{' '}
          <Link to="/register" className="font-bold text-sky-600 hover:text-navy-900">
            Create an account
          </Link>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {forgotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 px-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-navy-900">
                <KeyRound className="h-5 w-5 text-sky-500" />
                <h3 className="font-display text-lg font-bold">Reset Password</h3>
              </div>
              <button
                onClick={() => setForgotOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {resetStep === 1 ? (
              <form onSubmit={handleRequestReset} className="space-y-4">
                <p className="text-xs text-slate-600">
                  Enter your registered email address to receive a 6-digit verification code.
                </p>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="input-field"
                />
                <button type="submit" disabled={resetLoading} className="btn-primary w-full">
                  {resetLoading ? 'Generating Code...' : 'Send Reset Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirmReset} className="space-y-4">
                {demoCodeHint && (
                  <div className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs text-navy-900">
                    Development Reset Code: <strong className="text-sky-700">{demoCodeHint}</strong>
                  </div>
                )}
                <input
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="Enter 6-digit verification code"
                  className="input-field"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min. 6 characters)"
                  className="input-field"
                />
                <button type="submit" disabled={resetLoading} className="btn-primary w-full">
                  {resetLoading ? 'Updating Password...' : 'Confirm Password Reset'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginPage;
