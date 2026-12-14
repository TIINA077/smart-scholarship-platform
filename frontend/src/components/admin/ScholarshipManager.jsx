import { useState } from 'react';
import { Plus, Edit3, Trash2, X, Star } from 'lucide-react';
import { scholarshipAPI } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../StatusBadge';

const emptyScholarship = {
  title: '',
  university: '',
  country: '',
  degreeLevel: "Master's",
  studyField: 'Computer Science & AI',
  fundingType: 'Full Funding',
  amount: '',
  deadline: '',
  description: '',
  eligibilityRequirements: '',
  benefits: '',
  requiredDocuments: 'Curriculum Vitae (CV)\nOfficial Academic Transcripts\nDegree Certificates',
  isFeatured: false,
  status: 'Open',
};

const ScholarshipManager = ({ scholarships, onRefresh }) => {
  const toast = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyScholarship);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyScholarship);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingId(item._id);
    setForm({
      title: item.title || '',
      university: item.university || '',
      country: item.country || '',
      degreeLevel: item.degreeLevel || "Master's",
      studyField: item.studyField || '',
      fundingType: item.fundingType || 'Full Funding',
      amount: item.amount || '',
      deadline: item.deadline ? new Date(item.deadline).toISOString().split('T')[0] : '',
      description: item.description || '',
      eligibilityRequirements: (item.eligibilityRequirements || []).join('\n'),
      benefits: (item.benefits || []).join('\n'),
      requiredDocuments: (item.requiredDocuments || []).join('\n'),
      isFeatured: Boolean(item.isFeatured),
      status: item.status || 'Open',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await scholarshipAPI.update(editingId, form);
        toast.success('Scholarship updated successfully.');
      } else {
        await scholarshipAPI.create(form);
        toast.success('New scholarship published successfully.');
      }
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save scholarship.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This action cannot be undone.`)) return;
    try {
      await scholarshipAPI.remove(id);
      toast.success('Scholarship deleted.');
      onRefresh();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete scholarship.');
    }
  };

  const filtered = scholarships.filter((s) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.university.toLowerCase().includes(q) ||
      s.country.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:flex-row sm:items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search scholarships by title, university, or country..."
          className="input-field max-w-md"
        />
        <button onClick={openCreateModal} className="btn-primary shrink-0">
          <Plus className="h-4 w-4" />
          Add Scholarship
        </button>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Scholarship Title</th>
                <th className="px-5 py-3.5">University & Country</th>
                <th className="px-5 py-3.5">Degree / Funding</th>
                <th className="px-5 py-3.5">Deadline</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => (
                <tr key={item._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-semibold text-navy-900">
                    <div className="flex items-center gap-2">
                      {item.isFeatured && (
                        <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-400" />
                      )}
                      <span>{item.title}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    <p className="font-semibold text-navy-900">{item.university}</p>
                    <p>{item.country}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    <p>{item.degreeLevel}</p>
                    <p className="font-semibold text-sky-600">{item.fundingType}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {new Date(item.deadline).toLocaleDateString()}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(item)}
                        className="rounded-lg border border-slate-200 p-1.5 text-navy-900 hover:bg-sky-50"
                        title="Edit scholarship"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item._id, item.title)}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Delete scholarship"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-display text-xl font-bold text-navy-900">
                {editingId ? 'Edit Scholarship' : 'Add New Scholarship'}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Scholarship Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    University *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.university}
                    onChange={(e) => setForm({ ...form, university: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Country *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Degree Level *
                  </label>
                  <select
                    value={form.degreeLevel}
                    onChange={(e) => setForm({ ...form, degreeLevel: e.target.value })}
                    className="input-field"
                  >
                    <option value="Bachelor's">Bachelor's</option>
                    <option value="Master's">Master's</option>
                    <option value="PhD">PhD</option>
                    <option value="Diploma">Diploma</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Study Field *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.studyField}
                    onChange={(e) => setForm({ ...form, studyField: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Funding Type *
                  </label>
                  <select
                    value={form.fundingType}
                    onChange={(e) => setForm({ ...form, fundingType: e.target.value })}
                    className="input-field"
                  >
                    <option value="Full Funding">Full Funding</option>
                    <option value="Partial Funding">Partial Funding</option>
                    <option value="Tuition Waiver">Tuition Waiver</option>
                    <option value="Research Grant">Research Grant</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Funding Amount / Coverage *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    placeholder="e.g. $40,000 / year + Full Tuition"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Application Deadline *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.deadline}
                    onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                    Status *
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="input-field"
                  >
                    <option value="Open">Open</option>
                    <option value="Closing Soon">Closing Soon</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Eligibility Requirements (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.eligibilityRequirements}
                  onChange={(e) => setForm({ ...form, eligibilityRequirements: e.target.value })}
                  className="input-field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase text-slate-600">
                  Required Documents (one per line)
                </label>
                <textarea
                  rows={2}
                  value={form.requiredDocuments}
                  onChange={(e) => setForm({ ...form, requiredDocuments: e.target.value })}
                  className="input-field"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-navy-900">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-sky-500"
                />
                Feature this scholarship on the Homepage
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Publish Scholarship'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScholarshipManager;
