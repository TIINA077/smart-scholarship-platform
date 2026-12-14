import { useState } from 'react';
import { Eye, Download, CheckCircle2, XCircle, Clock, X } from 'lucide-react';
import { applicationAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../StatusBadge';

const ApplicationReviewer = ({ applications, onRefresh }) => {
  const toast = useToast();
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [updating, setUpdating] = useState(false);

  const openReviewModal = (app) => {
    setSelectedApp(app);
    setAdminNotes(app.adminNotes || '');
  };

  const handleStatusUpdate = async (newStatus) => {
    if (!selectedApp) return;
    setUpdating(true);
    try {
      await applicationAPI.updateStatus(selectedApp._id, {
        status: newStatus,
        adminNotes,
      });
      toast.success(`Application ${selectedApp.applicationNumber} marked as ${newStatus}.`);
      setSelectedApp(null);
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update application status.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDownloadDoc = async (appId, doc) => {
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
      toast.error('Failed to download student document.');
    }
  };

  const filtered = applications.filter((app) => {
    const matchesStatus = !statusFilter || app.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      app.applicationNumber.toLowerCase().includes(q) ||
      app.personalInfo?.fullName?.toLowerCase().includes(q) ||
      app.scholarship?.title?.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:flex-row sm:items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by applicant name, app #, or scholarship..."
          className="input-field max-w-md"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field w-48"
        >
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Under Review">Under Review</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">App #</th>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Scholarship</th>
                <th className="px-5 py-3.5">GPA</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-500">
                    No applications match the selected criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-navy-900">
                      {app.applicationNumber}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <p className="font-bold text-navy-900">
                        {app.personalInfo?.fullName || app.student?.fullName}
                      </p>
                      <p className="text-slate-500">{app.student?.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <p className="font-semibold text-navy-900">{app.scholarship?.title}</p>
                      <p className="text-slate-500">{app.scholarship?.university}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-slate-700">
                      {app.educationalBackground?.gpa}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => openReviewModal(app)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-600"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Review Docs
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-sky-600">
                    {selectedApp.applicationNumber}
                  </span>
                  <StatusBadge status={selectedApp.status} />
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-navy-900">
                  {selectedApp.personalInfo?.fullName} — {selectedApp.scholarship?.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-4 text-xs sm:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4 space-y-1.5">
                <h4 className="font-bold uppercase tracking-wider text-slate-500">
                  Personal & Contact
                </h4>
                <p><strong>Email:</strong> {selectedApp.personalInfo?.email}</p>
                <p><strong>Phone:</strong> {selectedApp.personalInfo?.phone}</p>
                <p><strong>Nationality:</strong> {selectedApp.personalInfo?.nationality}</p>
                <p><strong>Country:</strong> {selectedApp.personalInfo?.country}</p>
                <p><strong>Address:</strong> {selectedApp.personalInfo?.address}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4 space-y-1.5">
                <h4 className="font-bold uppercase tracking-wider text-slate-500">
                  Education & Program
                </h4>
                <p><strong>Institution:</strong> {selectedApp.educationalBackground?.currentInstitution}</p>
                <p><strong>Degree:</strong> {selectedApp.educationalBackground?.currentDegree} ({selectedApp.educationalBackground?.fieldOfStudy})</p>
                <p><strong>GPA:</strong> {selectedApp.educationalBackground?.gpa}</p>
                <p><strong>Test:</strong> {selectedApp.academicQualifications?.englishProficiency} ({selectedApp.academicQualifications?.testScore || 'N/A'})</p>
                <p><strong>Target:</strong> {selectedApp.studyProgram?.targetDegree} at {selectedApp.studyProgram?.targetUniversity}</p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-100 bg-white p-4 text-xs">
              <h4 className="mb-1 font-bold uppercase tracking-wider text-slate-500">
                Statement of Purpose
              </h4>
              <p className="whitespace-pre-line leading-relaxed text-slate-700">
                {selectedApp.academicQualifications?.statementOfPurpose}
              </p>
            </div>

            {/* Uploaded Documents Review */}
            <div className="mt-4 rounded-2xl border border-sky-100 bg-sky-50/50 p-4">
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-navy-900">
                Review Student Documents
              </h4>
              <div className="grid gap-2 sm:grid-cols-2">
                {selectedApp.documents?.cv && (
                  <button
                    onClick={() => handleDownloadDoc(selectedApp._id, selectedApp.documents.cv)}
                    className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-navy-900 shadow-2xs hover:bg-sky-100"
                  >
                    <span className="truncate">CV: {selectedApp.documents.cv.originalName}</span>
                    <Download className="h-4 w-4 shrink-0 text-sky-600" />
                  </button>
                )}
                {(selectedApp.documents?.transcripts || []).map((doc, i) => (
                  <button
                    key={`tr-${i}`}
                    onClick={() => handleDownloadDoc(selectedApp._id, doc)}
                    className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-navy-900 shadow-2xs hover:bg-sky-100"
                  >
                    <span className="truncate">Transcript: {doc.originalName}</span>
                    <Download className="h-4 w-4 shrink-0 text-sky-600" />
                  </button>
                ))}
                {(selectedApp.documents?.certificates || []).map((doc, i) => (
                  <button
                    key={`cert-${i}`}
                    onClick={() => handleDownloadDoc(selectedApp._id, doc)}
                    className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs font-semibold text-navy-900 shadow-2xs hover:bg-sky-100"
                  >
                    <span className="truncate">Certificate: {doc.originalName}</span>
                    <Download className="h-4 w-4 shrink-0 text-sky-600" />
                  </button>
                ))}
              </div>
            </div>

            {/* Committee Decision */}
            <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Reviewer Notes / Feedback (sent to student)
              </label>
              <textarea
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add official committee remarks or next-step instructions..."
                className="input-field"
              />
              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <button
                  disabled={updating}
                  onClick={() => handleStatusUpdate('Under Review')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-4 py-2 text-xs font-bold text-sky-800 hover:bg-sky-100"
                >
                  <Clock className="h-4 w-4" />
                  Mark Under Review
                </button>
                <button
                  disabled={updating}
                  onClick={() => handleStatusUpdate('Rejected')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
                >
                  <XCircle className="h-4 w-4" />
                  Reject Application
                </button>
                <button
                  disabled={updating}
                  onClick={() => handleStatusUpdate('Approved')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Approve Application
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApplicationReviewer;
