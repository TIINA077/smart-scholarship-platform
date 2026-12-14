import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Bookmark,
  Bell,
  UserCheck,
  Edit3,
  ArrowRight,
  Trash2,
  CheckCheck,
  Send,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { studentAPI, notificationAPI } from '../services/api';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

const StudentDashboardPage = () => {
  const { user, refreshUser } = useAuth();
  const toast = useToast();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    rejectedApplications: 0,
    savedCount: 0,
  });
  const [profile, setProfile] = useState({});
  const [recentApplications, setRecentApplications] = useState([]);
  const [savedScholarships, setSavedScholarships] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    country: '',
    phone: '',
    nationality: '',
    currentEducationLevel: "Bachelor's",
    institution: '',
    fieldOfStudy: '',
    gpa: '',
    graduationYear: '',
    languages: '',
    bio: '',
  });

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [profileRes, notifRes] = await Promise.all([
        studentAPI.getProfile(),
        notificationAPI.getAll(),
      ]);

      const d = profileRes.data;
      setStats(d.stats || {});
      setProfile(d.profile || {});
      setRecentApplications(d.recentApplications || []);
      setSavedScholarships(d.savedScholarships || []);

      setProfileForm({
        fullName: d.user?.fullName || '',
        country: d.user?.country || '',
        phone: d.profile?.phone || '',
        nationality: d.profile?.nationality || '',
        currentEducationLevel: d.profile?.currentEducationLevel || "Bachelor's",
        institution: d.profile?.institution || '',
        fieldOfStudy: d.profile?.fieldOfStudy || '',
        gpa: d.profile?.gpa || '',
        graduationYear: d.profile?.graduationYear || '',
        languages: d.profile?.languages || '',
        bio: d.profile?.bio || '',
      });

      setNotifications(notifRes.data.notifications || []);
      setUnreadCount(notifRes.data.unreadCount || 0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load student dashboard.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await studentAPI.updateProfile(profileForm);
      setProfile(data.profile);
      await refreshUser();
      setEditingProfile(false);
      toast.success('Your academic profile has been updated.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRemoveSaved = async (scholarshipId) => {
    try {
      await studentAPI.toggleSaved(scholarshipId);
      setSavedScholarships((prev) => prev.filter((s) => s._id !== scholarshipId));
      setStats((prev) => ({ ...prev, savedCount: Math.max(0, prev.savedCount - 1) }));
      toast.info('Removed from saved scholarships.');
    } catch {
      toast.error('Failed to remove saved scholarship.');
    }
  };

  const handleMarkRead = async (notifId) => {
    try {
      await notificationAPI.markRead(notifId);
      setNotifications((prev) =>
        prev.map((n) => (n._id === notifId ? { ...n, isRead: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read.');
    } catch {
      toast.error('Could not mark notifications as read.');
    }
  };

  const statCards = [
    {
      label: 'Total Applications',
      value: stats.totalApplications || 0,
      icon: FileText,
      tone: 'bg-navy-900 text-white',
      iconTone: 'bg-white/15 text-sky-300',
    },
    {
      label: 'Pending / In Review',
      value: stats.pendingApplications || 0,
      icon: Clock,
      tone: 'bg-white text-navy-900 border border-slate-200',
      iconTone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Approved Awards',
      value: stats.approvedApplications || 0,
      icon: CheckCircle2,
      tone: 'bg-white text-navy-900 border border-slate-200',
      iconTone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Rejected',
      value: stats.rejectedApplications || 0,
      icon: XCircle,
      tone: 'bg-white text-navy-900 border border-slate-200',
      iconTone: 'bg-rose-50 text-rose-600',
    },
  ];

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.fullName?.split(' ')[0] || 'Scholar'}`}
      subtitle="Monitor your applications, update your academic profile, and manage saved grants."
    >
      {loading ? (
        <LoadingSpinner message="Loading your student workspace..." />
      ) : (
        <div className="space-y-8">
          {/* Welcome Banner + Quick CTA */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-navy-900 via-navy-800 to-sky-700 p-6 text-white shadow-lg sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                Student Command Center
              </p>
              <h2 className="mt-1 font-display text-xl font-bold sm:text-2xl">
                Ready for your next scholarship milestone?
              </h2>
              <p className="mt-1 text-sm text-sky-100">
                Keep your profile updated and submit applications before upcoming deadlines.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <Link
                to="/apply"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-navy-900 shadow transition hover:bg-sky-50"
              >
                <Send className="h-4 w-4 text-sky-600" />
                Apply Now
              </Link>
              <Link
                to="/scholarships"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
              >
                Explore Grants
              </Link>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.label} className={`rounded-2xl p-5 shadow-card ${card.tone}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
                      {card.label}
                    </span>
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.iconTone}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="mt-3 font-display text-3xl font-extrabold">{card.value}</p>
                </div>
              );
            })}
          </div>

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Student Profile Panel */}
            <section className="card-surface p-6 lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-navy-900">Student Profile</h3>
                </div>
                <button
                  onClick={() => setEditingProfile(!editingProfile)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-sky-50"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  {editingProfile ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              {editingProfile ? (
                <form onSubmit={handleSaveProfile} className="space-y-3 text-sm">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={profileForm.fullName}
                        onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Country
                      </label>
                      <input
                        type="text"
                        value={profileForm.country}
                        onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Phone
                      </label>
                      <input
                        type="text"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Current Degree
                      </label>
                      <select
                        value={profileForm.currentEducationLevel}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, currentEducationLevel: e.target.value })
                        }
                        className="input-field"
                      >
                        <option value="High School">High School</option>
                        <option value="Diploma">Diploma</option>
                        <option value="Bachelor's">Bachelor's</option>
                        <option value="Master's">Master's</option>
                        <option value="PhD">PhD</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Institution
                      </label>
                      <input
                        type="text"
                        value={profileForm.institution}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, institution: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Field of Study
                      </label>
                      <input
                        type="text"
                        value={profileForm.fieldOfStudy}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, fieldOfStudy: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">GPA</label>
                      <input
                        type="text"
                        value={profileForm.gpa}
                        onChange={(e) => setProfileForm({ ...profileForm, gpa: e.target.value })}
                        placeholder="e.g. 3.85 / 4.0"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-600">
                        Graduation Year
                      </label>
                      <input
                        type="text"
                        value={profileForm.graduationYear}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, graduationYear: e.target.value })
                        }
                        className="input-field"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                      Academic Bio
                    </label>
                    <textarea
                      rows={2}
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <button type="submit" disabled={savingProfile} className="btn-primary w-full">
                    {savingProfile ? 'Saving...' : 'Save Profile Changes'}
                  </button>
                </form>
              ) : (
                <div className="space-y-3 text-sm">
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <p className="font-bold text-navy-900">{user?.fullName}</p>
                    <p className="text-xs text-slate-500">{user?.email}</p>
                  </div>
                  <dl className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <dt className="font-semibold text-slate-400">Country</dt>
                      <dd className="mt-0.5 font-medium text-navy-900">
                        {user?.country || 'Not specified'}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-400">Education Level</dt>
                      <dd className="mt-0.5 font-medium text-navy-900">
                        {profile.currentEducationLevel || 'Not specified'}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-400">Institution</dt>
                      <dd className="mt-0.5 font-medium text-navy-900">
                        {profile.institution || 'Add institution'}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-400">GPA</dt>
                      <dd className="mt-0.5 font-medium text-navy-900">
                        {profile.gpa || 'Not specified'}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="font-semibold text-slate-400">Field of Study</dt>
                      <dd className="mt-0.5 font-medium text-navy-900">
                        {profile.fieldOfStudy || 'Not specified'}
                      </dd>
                    </div>
                  </dl>
                </div>
              )}
            </section>

            {/* Notifications Panel */}
            <section className="card-surface p-6 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-navy-900">
                    Notifications ({unreadCount} unread)
                  </h3>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:text-navy-900"
                  >
                    <CheckCheck className="h-4 w-4" />
                    Mark all read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                  No notifications yet.
                </p>
              ) : (
                <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
                  {notifications.map((notif) => (
                    <div
                      key={notif._id}
                      onClick={() => !notif.isRead && handleMarkRead(notif._id)}
                      className={`cursor-pointer rounded-xl border p-3.5 transition ${
                        notif.isRead
                          ? 'border-slate-100 bg-white text-slate-600'
                          : 'border-sky-200 bg-sky-50/70 text-navy-900'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-bold">{notif.title}</p>
                        {!notif.isRead && (
                          <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-sky-500" />
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{notif.message}</p>
                      <p className="mt-1.5 text-[11px] text-slate-400">
                        {new Date(notif.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Recent Applications */}
          <section className="card-surface p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-navy-900">Recent Applications</h3>
              <Link
                to="/my-applications"
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:text-navy-900"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {recentApplications.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center">
                <p className="text-sm font-semibold text-navy-900">
                  You haven't submitted any applications yet.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Find a matching scholarship and upload your documents to get started.
                </p>
                <Link to="/scholarships" className="btn-primary mt-4 text-xs">
                  Browse Scholarships
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
                      <th className="pb-3 pr-4">App #</th>
                      <th className="pb-3 pr-4">Scholarship</th>
                      <th className="pb-3 pr-4">University</th>
                      <th className="pb-3 pr-4">Date</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentApplications.map((app) => (
                      <tr key={app._id} className="hover:bg-slate-50/70">
                        <td className="py-3.5 pr-4 font-mono text-xs font-semibold text-navy-900">
                          {app.applicationNumber}
                        </td>
                        <td className="py-3.5 pr-4 font-semibold text-navy-900">
                          {app.scholarship?.title || 'Scholarship'}
                        </td>
                        <td className="py-3.5 pr-4 text-slate-600">
                          {app.scholarship?.university}
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-slate-500">
                          {new Date(app.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 pr-4">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="py-3.5 text-right">
                          <Link
                            to="/my-applications"
                            className="text-xs font-bold text-sky-600 hover:text-navy-900"
                          >
                            Track Progress
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Saved Scholarships */}
          <section className="card-surface p-6">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bookmark className="h-5 w-5 text-sky-500" />
                <h3 className="font-display text-lg font-bold text-navy-900">
                  Saved Scholarships ({savedScholarships.length})
                </h3>
              </div>
              <Link
                to="/scholarships"
                className="text-xs font-bold text-sky-600 hover:text-navy-900"
              >
                Discover More
              </Link>
            </div>

            {savedScholarships.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                Bookmark scholarships from the directory to compare them here.
              </p>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {savedScholarships.map((item) => (
                  <div
                    key={item._id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 p-4 transition hover:border-sky-300"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="line-clamp-2 text-sm font-bold text-navy-900">
                          {item.title}
                        </h4>
                        <button
                          onClick={() => handleRemoveSaved(item._id)}
                          title="Remove bookmark"
                          className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.university} • {item.country}
                      </p>
                      <p className="mt-2 text-xs font-semibold text-sky-600">{item.amount}</p>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Link
                        to={`/scholarships/${item._id}`}
                        className="btn-outline flex-1 py-1.5 text-xs"
                      >
                        Details
                      </Link>
                      <Link
                        to={`/apply?scholarshipId=${item._id}`}
                        className="btn-primary flex-1 py-1.5 text-xs"
                      >
                        Apply
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </DashboardLayout>
  );
};

export default StudentDashboardPage;
