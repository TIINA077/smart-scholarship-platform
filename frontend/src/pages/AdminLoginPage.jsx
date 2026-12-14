import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, UserPlus, ArrowLeft } from 'lucide-react';
import useAuth from '../hooks/useAuth';
import { authAPI } from '../services/api';
import { useToast } from '../context/ToastContext';

const AdminLoginPage = () => {
  const { login, refreshUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'setup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [setupForm, setSetupForm] = useState({
    fullName: '',
    email: '',
    password: '',
    setupKey: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email, password, requiredRole: 'admin' }, true);
      toast.success('Administrator authentication verified.');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Administrator login failed.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdminSetup = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { data } = await authAPI.setupAdmin(setupForm);
      localStorage.setItem('ss_token', data.token);
      localStorage.setItem('ss_user', JSON.stringify(data.user));
      await refreshUser();
      toast.success('New administrator account provisioned!');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Admin setup failed.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-navy-700 bg-white p-8 shadow-2xl sm:p-10">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Public Portal
        </Link>

        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-sky-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-navy-900">
            Administrator Console
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Restricted access for authorized scholarship administrators only.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-2 transition ${
              mode === 'login' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            Admin Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('setup');
              setError('');
            }}
            className={`rounded-lg py-2 transition ${
              mode === 'setup' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-500'
            }`}
          >
            Secure Admin Setup
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@smartscholarship.edu"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="input-field"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <Lock className="h-4 w-4" />
              {submitting ? 'Authenticating...' : 'Access Admin Dashboard'}
            </button>

            <div className="rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-xs text-slate-600">
              <span className="font-bold text-navy-900">Seeded Admin:</span>{' '}
              <code className="text-sky-700">admin@smartscholarship.edu</code> /{' '}
              <code className="text-sky-700">Admin@123456</code>
            </div>
          </form>
        ) : (
          <form onSubmit={handleAdminSetup} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Full Name
              </label>
              <input
                type="text"
                required
                value={setupForm.fullName}
                onChange={(e) => setSetupForm({ ...setupForm, fullName: e.target.value })}
                placeholder="Administrator Name"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={setupForm.email}
                onChange={(e) => setSetupForm({ ...setupForm, email: e.target.value })}
                placeholder="newadmin@smartscholarship.edu"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Password (min. 8 chars)
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={setupForm.password}
                onChange={(e) => setSetupForm({ ...setupForm, password: e.target.value })}
                placeholder="Strong password"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600">
                Admin Setup Key
              </label>
              <input
                type="password"
                required
                value={setupForm.setupKey}
                onChange={(e) => setSetupForm({ ...setupForm, setupKey: e.target.value })}
                placeholder="Enter ADMIN_SETUP_KEY"
                className="input-field"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-sky w-full py-3">
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Provisioning Admin...' : 'Create Authorized Admin'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AdminLoginPage;
