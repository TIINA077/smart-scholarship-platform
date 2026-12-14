import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Eye,
  Download,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  X,
  Plus,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { applicationAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

const MyApplicationsPage = () => {
  const toast = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchMyApplications = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await applicationAPI.getMine();
      setApplications(data.applications || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load your applications.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchMyApplications();
  }, [fetchMyApplications]);

  const handleDownloadDocument = async (appId, doc) => {
    try {
      const response = await applicationAPI.downloadDocument(appId, doc.filename);
      const url = window.URL.createObjectURL(new Blob([response.data], { type: doc.mimetype }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', doc.originalName || doc.filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error('Failed to download document.');
    }
  };

  const filtered = applications.filter((app) => {
    const matchesStatus = !statusFilter || app.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      app.applicationNumber.toLowerCase().includes(q) ||
      app.scholarship?.title?.toLowerCase().includes(q) ||
      app.scholarship?.university?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const renderProgressTracker = (status) => {
    const steps = ['Pending', 'Under Review', status === 'Rejected' ? 'Rejected' : 'Approved'];
    const currentIndex =
      status === 'Pending' ? 0 : status === 'Under Review' ? 1 : 2;

    return (
      <div className="my-4 rounded-2xl border border-slate-100 bg-slate-50 p-4">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
          Application Progress
        </p>
        <div className="grid grid-cols-3 gap-2">
          {steps.map((step, idx) => {
            const reached = idx <= currentIndex;
            const isRejected = step === 'Rejected' && status === 'Rejected';
            return (
              <div key={step} className="flex flex-col items-center text-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                    isRejected
                      ? 'bg-rose-600 text-white'
                      : reached
                      ? 'bg-sky-500 text-white'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isRejected ? (
                    <XCircle className="h-4 w-4" />
                  ) : reached ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Clock className="h-4 w-4" />
                  )}
                </div>
                <span
                  className={`mt-1.5 text-xs font-semibold ${
                    isRejected
                      ? 'text-rose-700'
                      : reached
                      ? 'text-navy-900'
                      : 'text-slate-400'
                  }`}
                >
                  {step}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <DashboardLayout
      title="My Applications"
      subtitle="View submitted applications, uploaded files, and real-time committee decisions."
    >
      <div className="space-y-6">
        {/* Controls */}
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:flex-row sm:items-center">
          <div className="flex flex-1 flex-wrap gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by scholarship or application #..."
                className="input-field pl-10"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field w-44"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Under Review">Under Review</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <Link to="/apply" className="btn-primary shrink-0">
            <Plus className="h-4 w-4" />
            New Application
          </Link>
        </div>

        {/* Table */}
        {loading ? (
          <LoadingSpinner message="Loading your submitted applications..." />
        ) : filtered.length === 0 ? (
          <div className="card-surface p-12 text-center">
            <FileText className="mx-auto mb-3 h-10 w-10 text-sky-400" />
            <h3 className="font-display text-lg font-bold text-navy-900">
              No Applications Found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {applications.length === 0
                ? 'Start applying to scholarships to track your status here.'
                : 'No applications match your current filter.'}
            </p>
            <Link to="/scholarships" className="btn-primary mt-5">
              Browse Scholarships
            </Link>
          </div>
        ) : (
          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Application #</th>
                    <th className="px-6 py-4">Scholarship Name</th>
                    <th className="px-6 py-4">University</th>
                    <th className="px-6 py-4">Application Date</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((app) => (
                    <tr key={app._id} className="hover:bg-sky-50/40">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-navy-900">
                        {app.applicationNumber}
                      </td>
                      <td className="px-6 py-4 font-semibold text-navy-900">
                        {app.scholarship?.title || 'Scholarship'}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {app.studyProgram?.targetUniversity || app.scholarship?.university}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {new Date(app.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedApp(app)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-bold text-navy-900 transition hover:bg-navy-900 hover:text-white"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View & Track
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Application Detail & Tracking Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-sky-600">
                  {selectedApp.applicationNumber}
                </span>
                <h3 className="mt-1 font-display text-xl font-bold text-navy-900">
                  {selectedApp.scholarship?.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedApp.studyProgram?.targetUniversity} •{' '}
                  {selectedApp.studyProgram?.targetDegree}
                </p>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {renderProgressTracker(selectedApp.status)}

            {selectedApp.adminNotes && (
              <div className="mb-4 rounded-xl border border-sky-200 bg-sky-50 p-4 text-xs text-navy-900">
                <strong className="block text-sky-700">Committee Feedback:</strong>
                <p className="mt-1">{selectedApp.adminNotes}</p>
              </div>
            )}

            <div className="grid gap-4 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4">
                <h4 className="mb-2 font-bold uppercase tracking-wider text-slate-500">
                  Applicant Summary
                </h4>
                <p>
                  <strong>Name:</strong> {selectedApp.personalInfo?.fullName}
                </p>
                <p className="mt-1">
                  <strong>Email:</strong> {selectedApp.personalInfo?.email}
                </p>
                <p className="mt-1">
                  <strong>Institution:</strong>{' '}
                  {selectedApp.educationalBackground?.currentInstitution}
                </p>
                <p className="mt-1">
                  <strong>GPA:</strong> {selectedApp.educationalBackground?.gpa}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <h4 className="mb-2 font-bold uppercase tracking-wider text-slate-500">
                  Uploaded Documents
                </h4>
                <div className="space-y-2">
                  {selectedApp.documents?.cv && (
                    <button
                      onClick={() =>
                        handleDownloadDocument(selectedApp._id, selectedApp.documents.cv)
                      }
                      className="flex w-full items-center justify-between rounded-lg bg-white px-3 py-2 text-left font-medium text-navy-900 shadow-2xs hover:bg-sky-50"
                    >
                      <span className="truncate">CV: {selectedApp.documents.cv.originalName}</span>
                      <Download className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                    </button>
                  )}
                  {(selectedApp.documents?.transcripts || []).map((doc, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleDownloadDocument(selectedApp._id, doc)}
                      className="flex w-full items-center justify-between rounded-lg bg-white px-3 py-2 text-left font-medium text-navy-900 shadow-2xs hover:bg-sky-50"
                    >
                      <span className="truncate">Transcript: {doc.originalName}</span>
                      <Download className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                    </button>
                  ))}
                  {(selectedApp.documents?.certificates || []).map((doc, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleDownloadDocument(selectedApp._id, doc)}
                      className="flex w-full items-center justify-between rounded-lg bg-white px-3 py-2 text-left font-medium text-navy-900 shadow-2xs hover:bg-sky-50"
                    >
                      <span className="truncate">Certificate: {doc.originalName}</span>
                      <Download className="h-3.5 w-3.5 shrink-0 text-sky-600" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5">
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Status Timeline
              </h4>
              <div className="space-y-2">
                {(selectedApp.timeline || []).map((event, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 p-3 text-xs"
                  >
                    <div>
                      <StatusBadge status={event.status} />
                      <p className="mt-1.5 text-slate-700">{event.message}</p>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {new Date(event.timestamp).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default MyApplicationsPage;
