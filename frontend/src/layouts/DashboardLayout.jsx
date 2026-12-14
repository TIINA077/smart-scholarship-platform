import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  LayoutDashboard,
  FileText,
  Send,
  Search,
  LogOut,
  Menu,
  X,
  Users,
  Award,
  FolderKanban,
  Bell,
  BarChart3,
  ShieldCheck,
  Home,
} from 'lucide-react';
import useAuth from '../hooks/useAuth';

const DashboardLayout = ({ children, title, subtitle, activeTab, onSelectTab }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const studentNav = [
    { to: '/dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
    { to: '/scholarships', label: 'Find Scholarships', icon: Search },
    { to: '/apply', label: 'New Application', icon: Send },
    { to: '/my-applications', label: 'My Applications', icon: FileText },
    { to: '/', label: 'Public Website', icon: Home },
  ];

  const adminNav = [
    { id: 'overview', label: 'Analytics Overview', icon: LayoutDashboard },
    { id: 'scholarships', label: 'Manage Scholarships', icon: Award },
    { id: 'applications', label: 'Review Applications', icon: FileText },
    { id: 'students', label: 'Manage Students', icon: Users },
    { id: 'categories', label: 'Manage Categories', icon: FolderKanban },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'reports', label: 'Reports & Export', icon: BarChart3 },
  ];

  const handleLogout = () => {
    logout();
    navigate(isAdmin ? '/admin/login' : '/login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col justify-between bg-navy-900 p-5 text-white">
      <div>
        <Link to="/" className="mb-8 flex items-center gap-2.5 px-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500 text-white shadow">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <span className="block font-display text-lg font-extrabold leading-none">
              Smart<span className="text-sky-400">Scholar</span>
            </span>
            <span className="text-[11px] font-medium text-sky-200/80">
              {isAdmin ? 'Admin Console' : 'Student Portal'}
            </span>
          </div>
        </Link>

        <div className="mb-6 rounded-2xl border border-navy-700 bg-navy-800/70 p-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sm font-bold text-sky-300">
              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{user?.fullName}</p>
              <p className="truncate text-xs text-slate-400">{user?.email}</p>
            </div>
          </div>
          {isAdmin && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Authorized Admin
            </div>
          )}
        </div>

        <nav className="space-y-1.5">
          {isAdmin && onSelectTab
            ? adminNav.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelectTab(item.id);
                      setSidebarOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-sky-500 text-white shadow-sm'
                        : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })
            : studentNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? 'bg-sky-500 text-white shadow-sm'
                          : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
        </nav>
      </div>

      <div className="border-t border-navy-800 pt-4">
        {isAdmin && (
          <Link
            to="/"
            className="mb-2 flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-navy-800 hover:text-white"
          >
            <Home className="h-4 w-4" />
            Public Website
          </Link>
        )}
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-300 transition hover:bg-rose-500/15 hover:text-rose-200"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-72">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-300 hover:bg-navy-800"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-navy-900 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-xl font-bold text-navy-900 sm:text-2xl">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-slate-500 sm:text-sm">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/scholarships"
              className="hidden rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-navy-900 transition hover:border-sky-300 hover:bg-sky-50 sm:inline-flex"
            >
              Browse Scholarships
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
