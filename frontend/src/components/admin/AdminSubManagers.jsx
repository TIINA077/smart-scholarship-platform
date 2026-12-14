import { useState } from 'react';
import { Plus, Trash2, Send, Download, UserCheck, UserX } from 'lucide-react';
import { studentAPI, categoryAPI, notificationAPI, adminAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export const StudentManager = ({ students, onRefresh }) => {
  const toast = useToast();
  const [search, setSearch] = useState('');

  const handleToggleStatus = async (studentId) => {
    try {
      const { data } = await studentAPI.toggleStudentStatus(studentId);
      toast.success(data.message);
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update student status.');
    }
  };

  const filtered = students.filter((s) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.country || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search students by name, email, or country..."
          className="input-field max-w-md"
        />
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Student Name</th>
                <th className="px-5 py-3.5">Email & Country</th>
                <th className="px-5 py-3.5">Academic Profile</th>
                <th className="px-5 py-3.5">Applications</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((st) => (
                <tr key={st._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-bold text-navy-900">{st.fullName}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    <p>{st.email}</p>
                    <p className="text-slate-400">{st.country || 'N/A'}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    <p>{st.profile?.institution || 'Profile incomplete'}</p>
                    <p className="text-slate-400">
                      {st.profile?.fieldOfStudy || ''} {st.profile?.gpa ? `• GPA ${st.profile.gpa}` : ''}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-bold text-navy-900">
                    {st.applicationsCount || 0}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        st.isActive
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {st.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => handleToggleStatus(st._id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        st.isActive
                          ? 'border border-rose-200 text-rose-600 hover:bg-rose-50'
                          : 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                      }`}
                    >
                      {st.isActive ? (
                        <>
                          <UserX className="h-3.5 w-3.5" /> Deactivate
                        </>
                      ) : (
                        <>
                          <UserCheck className="h-3.5 w-3.5" /> Activate
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const CategoryManager = ({ categories, onRefresh }) => {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', type: 'studyField', description: '' });
  const [creating, setCreating] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await categoryAPI.create(form);
      toast.success('Category added.');
      setForm({ name: '', type: 'studyField', description: '' });
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add category.');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await categoryAPI.remove(id);
      toast.success('Category removed.');
      onRefresh();
    } catch {
      toast.error('Failed to delete category.');
    }
  };

  const typeLabels = {
    studyField: 'Study Field',
    degreeLevel: 'Degree Level',
    fundingType: 'Funding Type',
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="card-surface p-6 lg:col-span-4">
        <h3 className="font-display text-lg font-bold text-navy-900">Add Category</h3>
        <form onSubmit={handleCreate} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
              Category Type
            </label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="input-field"
            >
              <option value="studyField">Study Field</option>
              <option value="degreeLevel">Degree Level</option>
              <option value="fundingType">Funding Type</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
              Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Data Science"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
              Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input-field"
            />
          </div>
          <button type="submit" disabled={creating} className="btn-primary w-full">
            <Plus className="h-4 w-4" />
            {creating ? 'Adding...' : 'Add Category'}
          </button>
        </form>
      </div>

      <div className="card-surface overflow-hidden lg:col-span-8">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Type</th>
                <th className="px-5 py-3.5">Description</th>
                <th className="px-5 py-3.5 text-right">Delete</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((cat) => (
                <tr key={cat._id}>
                  <td className="px-5 py-3 font-bold text-navy-900">{cat.name}</td>
                  <td className="px-5 py-3">
                    <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                      {typeLabels[cat.type] || cat.type}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-500">{cat.description || '—'}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleDelete(cat._id)}
                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const NotificationManager = ({ students, sentNotifications, onRefresh }) => {
  const toast = useToast();
  const [form, setForm] = useState({
    recipientId: 'all',
    title: '',
    message: '',
    type: 'announcement',
  });
  const [sending, setSending] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await notificationAPI.broadcast(form);
      toast.success(data.message);
      setForm({ recipientId: 'all', title: '', message: '', type: 'announcement' });
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send notification.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="card-surface p-6 lg:col-span-5">
        <h3 className="font-display text-lg font-bold text-navy-900">Send Notification</h3>
        <form onSubmit={handleSend} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
              Recipient
            </label>
            <select
              value={form.recipientId}
              onChange={(e) => setForm({ ...form, recipientId: e.target.value })}
              className="input-field"
            >
              <option value="all">All Active Students ({students.length})</option>
              {students.map((st) => (
                <option key={st._id} value={st._id}>
                  {st.fullName} ({st.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600">Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Fall 2027 Deadline Reminder"
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
              Message *
            </label>
            <textarea
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Write announcement details..."
              className="input-field"
            />
          </div>
          <button type="submit" disabled={sending} className="btn-primary w-full">
            <Send className="h-4 w-4" />
            {sending ? 'Sending...' : 'Dispatch Notification'}
          </button>
        </form>
      </div>

      <div className="card-surface p-6 lg:col-span-7">
        <h3 className="mb-4 font-display text-lg font-bold text-navy-900">
          Recently Dispatched Notifications
        </h3>
        {sentNotifications.length === 0 ? (
          <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
            No manual broadcasts sent yet.
          </p>
        ) : (
          <div className="max-h-96 space-y-2.5 overflow-y-auto">
            {sentNotifications.map((n) => (
              <div key={n._id} className="rounded-xl border border-slate-100 p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="text-navy-900">{n.title}</strong>
                  <span className="text-slate-400">
                    {new Date(n.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-1 text-slate-600">{n.message}</p>
                <p className="mt-1 text-[11px] font-semibold text-sky-600">
                  To: {n.recipient?.fullName || 'Student'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const ReportsManager = () => {
  const toast = useToast();
  const [reportType, setReportType] = useState('applications');
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (type = reportType) => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getReport({ type, format: 'json' });
      setReportData(data);
    } catch {
      toast.error('Failed to generate report.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCsv = async () => {
    try {
      const response = await adminAPI.downloadCsvReport(reportType);
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `smart-scholarship-${reportType}-report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('CSV report downloaded.');
    } catch {
      toast.error('Failed to export CSV report.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="input-field w-56"
          >
            <option value="applications">Applications Report</option>
            <option value="scholarships">Scholarships Report</option>
            <option value="students">Registered Students Report</option>
          </select>
          <button
            onClick={() => handleGenerate(reportType)}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? 'Generating...' : 'Generate Preview'}
          </button>
        </div>

        <button onClick={handleDownloadCsv} className="btn-sky">
          <Download className="h-4 w-4" />
          Export CSV Report
        </button>
      </div>

      {reportData && (
        <div className="card-surface overflow-hidden p-5">
          <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
            <span className="font-bold uppercase text-navy-900">
              {reportData.reportType} Report ({reportData.totalRecords} records)
            </span>
            <span>Generated: {new Date(reportData.generatedAt).toLocaleString()}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 uppercase text-slate-500">
                <tr>
                  {(reportData.headers || []).map((h) => (
                    <th key={h} className="px-4 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(reportData.rows || []).map((row, idx) => (
                  <tr key={idx}>
                    {Object.values(row).map((val, cIdx) => (
                      <td key={cIdx} className="px-4 py-2.5 text-slate-700">
                        {String(val)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
