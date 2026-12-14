import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';

const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/scholarships', label: 'Scholarships' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-sky-400 shadow-sm">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <span className="block font-display text-lg font-extrabold leading-none tracking-tight text-navy-900">
              Smart<span className="text-sky-500">Scholar</span>
            </span>
            <span className="text-[11px] font-medium tracking-wide text-slate-500">
              Global Opportunities
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-sky-50 text-navy-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to={isAdmin ? '/admin/dashboard' : '/dashboard'}
                className="btn-outline px-4 py-2 text-xs"
              >
                {isAdmin ? (
                  <ShieldCheck className="h-4 w-4 text-sky-600" />
                ) : (
                  <LayoutDashboard className="h-4 w-4 text-sky-600" />
                )}
                <span>{isAdmin ? 'Admin Portal' : 'Student Dashboard'}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/admin/login"
                className="text-xs font-semibold text-slate-500 transition hover:text-navy-900"
              >
                Admin
              </Link>
              <Link to="/login" className="btn-outline px-4 py-2 text-xs">
                Student Login
              </Link>
              <Link to="/register" className="btn-primary px-4 py-2 text-xs">
                Register Free
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-xl border border-slate-200 p-2 text-navy-900 md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2.5 text-sm font-semibold ${
                    isActive ? 'bg-sky-50 text-navy-900' : 'text-slate-600'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
            {isAuthenticated ? (
              <>
                <div className="px-2 pb-1 text-xs font-medium text-slate-500">
                  Signed in as <strong className="text-navy-900">{user?.fullName}</strong>
                </div>
                <Link
                  to={isAdmin ? '/admin/dashboard' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  {isAdmin ? 'Admin Dashboard' : 'My Dashboard'}
                </Link>
                <button onClick={handleLogout} className="btn-outline w-full text-rose-600">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-outline w-full"
                >
                  Student Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  Create Student Account
                </Link>
                <Link
                  to="/admin/login"
                  onClick={() => setMobileOpen(false)}
                  className="mt-1 text-center text-xs font-semibold text-slate-500"
                >
                  Administrator Login
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
