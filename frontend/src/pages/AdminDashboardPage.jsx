import { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Award,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Globe2,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import {
  adminAPI,
  scholarshipAPI,
  applicationAPI,
  studentAPI,
  categoryAPI,
} from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';
import ScholarshipManager from '../components/admin/ScholarshipManager';
import ApplicationReviewer from '../components/admin/ApplicationReviewer';
import {
  StudentManager,
  CategoryManager,
  NotificationManager,
  ReportsManager,
} from '../components/admin/AdminSubManagers';

const TAB_TITLES = {
  overview: {
    title: 'Admin Analytics Overview',
    subtitle: 'Real-time platform KPIs, application pipelines, and scholarship performance.',
  },
  scholarships: {
    title: 'Manage Scholarships',
    subtitle: 'Create, edit, feature, and retire local and international scholarship listings.',
  },
  applications: {
    title: 'Review Applications',
    subtitle: 'Inspect uploaded student documents, leave feedback, and approve or reject awards.',
  },
  students: {
    title: 'Manage Students',
    subtitle: 'View registered scholars, academic backgrounds, and account status.',
  },
  categories: {
    title: 'Manage Categories',
    subtitle: 'Configure study fields, degree levels, and funding classifications.',
  },
  notifications: {
    title: 'Manage Notifications',
    subtitle: 'Broadcast official announcements and deadline reminders to students.',
  },
  reports: {
    title: 'Generate Reports',
    subtitle: 'Preview real-time operational data and export CSV files for institutional review.',
  },
};

const AdminDashboardPage = () => {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [analytics, setAnalytics] = useState({});
  const [scholarships, setScholarships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [students, setStudents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sentNotifications, setSentNotifications] = useState([]);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [analyticsRes, scholRes, appRes, stuRes, catRes, notifRes] = await Promise.all([
        adminAPI.getAnalytics(),
        scholarshipAPI.getAll({ limit: 100 }),
        applicationAPI.getAll(),
        studentAPI.getAllStudents(),
        categoryAPI.getAll(),
        adminAPI.getSentNotifications(),
      ]);

      setAnalytics(analyticsRes.data.analytics || {});
      setScholarships(scholRes.data.scholarships || []);
      setApplications(appRes.data.applications || []);
      setStudents(stuRes.data.students || []);
      setCategories(catRes.data.categories || []);
      setSentNotifications(notifRes.data.notifications || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load administrator data.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const kpis = [
    {
      label: 'Total Students',
      value: analytics.totalStudents || 0,
      icon: Users,
      accent: 'bg-navy-900 text-white',
      iconBox: 'bg-white/15 text-sky-300',
    },
    {
      label: 'Total Scholarships',
      value: analytics.totalScholarships || 0,
      icon: Award,
      accent: 'bg-white border border-slate-200 text-navy-900',
      iconBox: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Total Applications',
      value: analytics.totalApplications || 0,
      icon: FileText,
      accent: 'bg-white border border-slate-200 text-navy-900',
      iconBox: 'bg-navy-50 text-navy-900',
    },
    {
      label: 'Pending Review',
      value: analytics.pendingApplications || 0,
      icon: Clock,
      accent: 'bg-white border border-slate-200 text-navy-900',
      iconBox: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Approved Apps',
      value: analytics.approvedApplications || 0,
      icon: CheckCircle2,
      accent: 'bg-white border border-slate-200 text-navy-900',
      iconBox: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Rejected Apps',
      value: analytics.rejectedApplications || 0,
      icon: XCircle,
      accent: 'bg-white border border-slate-200 text-navy-900',
      iconBox: 'bg-rose-50 text-rose-600',
    },
  ];

  const tabMeta = TAB_TITLES[activeTab] || TAB_TITLES.overview;

  return (
    <DashboardLayout
      title={tabMeta.title}
      subtitle={tabMeta.subtitle}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {loading ? (
        <LoadingSpinner message="Loading administrator console..." />
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* KPI Grid */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                {kpis.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className={`rounded-2xl p-4 shadow-card ${item.accent}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">
                          {item.label}
                        </span>
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-xl ${item.iconBox}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                      </div>
                      <p className="mt-3 font-display text-2xl font-extrabold">{item.value}</p>
                    </div>
                  );
                })}
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                {/* Recent Applications */}
                <div className="card-surface p-6 lg:col-span-7">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="font-display text-lg font-bold text-navy-900">
                      Recent Submissions
                    </h3>
                    <button
                      onClick={() => setActiveTab('applications')}
                      className="text-xs font-bold text-sky-600 hover:text-navy-900"
                    >
                      Manage All →
                    </button>
                  </div>

                  {(analytics.recentApplications || []).length === 0 ? (
                    <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                      No applications submitted yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {analytics.recentApplications.map((app) => (
                        <div
                          key={app._id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-3.5"
                        >
                          <div>
                            <p className="text-sm font-bold text-navy-900">
                              {app.personalInfo?.fullName || app.student?.fullName}
                            </p>
                            <p className="text-xs text-slate-500">
                              {app.scholarship?.title} • {app.applicationNumber}
                            </p>
                          </div>
                          <StatusBadge status={app.status} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Scholarships by Country & Top Programs */}
                <div className="space-y-6 lg:col-span-5">
                  <div className="card-surface p-6">
                    <div className="mb-4 flex items-center gap-2">
                      <Globe2 className="h-5 w-5 text-sky-500" />
                      <h3 className="font-display text-lg font-bold text-navy-900">
                        Scholarships by Country
                      </h3>
                    </div>
                    <div className="space-y-3">
                      {(analytics.countryBreakdown || []).map((c) => {
                        const pct = Math.min(
                          100,
                          Math.round((c.count / Math.max(1, analytics.totalScholarships)) * 100)
                        );
                        return (
                          <div key={c._id}>
                            <div className="mb-1 flex justify-between text-xs font-semibold">
                              <span className="text-navy-900">{c._id}</span>
                              <span className="text-sky-600">{c.count}</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-sky-500"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="card-surface p-6">
                    <div className="mb-3 flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-sky-500" />
                      <h3 className="font-display text-lg font-bold text-navy-900">
                        Quick Actions
                      </h3>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <button
                        onClick={() => setActiveTab('scholarships')}
                        className="btn-outline justify-start py-2"
                      >
                        + Add Scholarship
                      </button>
                      <button
                        onClick={() => setActiveTab('applications')}
                        className="btn-outline justify-start py-2"
                      >
                        Review Queue
                      </button>
                      <button
                        onClick={() => setActiveTab('notifications')}
                        className="btn-outline justify-start py-2"
                      >
                        Send Alert
                      </button>
                      <button
                        onClick={() => setActiveTab('reports')}
                        className="btn-outline justify-start py-2"
                      >
                        Export CSV
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'scholarships' && (
            <ScholarshipManager scholarships={scholarships} onRefresh={loadAdminData} />
          )}

          {activeTab === 'applications' && (
            <ApplicationReviewer applications={applications} onRefresh={loadAdminData} />
          )}

          {activeTab === 'students' && (
            <StudentManager students={students} onRefresh={loadAdminData} />
          )}

          {activeTab === 'categories' && (
            <CategoryManager categories={categories} onRefresh={loadAdminData} />
          )}

          {activeTab === 'notifications' && (
            <NotificationManager
              students={students}
              sentNotifications={sentNotifications}
              onRefresh={loadAdminData}
            />
          )}

          {activeTab === 'reports' && <ReportsManager />}
        </>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboardPage;
