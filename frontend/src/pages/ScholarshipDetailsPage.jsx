import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  MapPin,
  GraduationCap,
  BookOpen,
  Banknote,
  Calendar,
  CheckCircle2,
  FileText,
  Bookmark,
  Send,
  Sparkles,
} from 'lucide-react';
import { scholarshipAPI, studentAPI } from '../services/api';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusBadge from '../components/StatusBadge';

const ScholarshipDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isStudent, isAdmin } = useAuth();
  const toast = useToast();

  const [scholarship, setScholarship] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await scholarshipAPI.getById(id);
        setScholarship(data.scholarship);

        if (isStudent) {
          const savedRes = await studentAPI.getSaved();
          const savedList = savedRes.data.savedScholarships || [];
          setIsSaved(savedList.some((s) => s._id === id));
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Scholarship not found.');
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
  }, [id, isStudent]);

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      toast.info('Please log in as a student to save scholarships.');
      navigate('/login');
      return;
    }
    try {
      const { data } = await studentAPI.toggleSaved(id);
      setIsSaved(data.saved);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update saved status.');
    }
  };

  const handleApply = () => {
    if (!isAuthenticated) {
      toast.info('Please log in to submit your scholarship application.');
      navigate('/login', { state: { from: { pathname: `/apply?scholarshipId=${id}` } } });
      return;
    }
    if (isAdmin) {
      toast.info('Administrators cannot submit student applications.');
      return;
    }
    navigate(`/apply?scholarshipId=${id}`);
  };

  if (loading) return <LoadingSpinner fullScreen message="Loading scholarship details..." />;

  if (error || !scholarship) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8">
          <h2 className="text-xl font-bold text-rose-900">Scholarship Unavailable</h2>
          <p className="mt-2 text-sm text-rose-700">{error}</p>
          <Link to="/scholarships" className="btn-primary mt-5">
            Back to All Scholarships
          </Link>
        </div>
      </div>
    );
  }

  const deadlineFormatted = new Date(scholarship.deadline).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="bg-slate-50/60 py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/scholarships"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Scholarships
        </Link>

        {/* Hero Summary Banner */}
        <div className="mb-8 rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-8 text-white shadow-xl">
          <div className="flex flex-wrap items-center gap-2.5">
            {scholarship.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-500 px-3 py-1 text-xs font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5" />
                Featured Award
              </span>
            )}
            <StatusBadge status={scholarship.status} />
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
            {scholarship.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-200">
            <span className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-sky-400" />
              {scholarship.university}
            </span>
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-sky-400" />
              {scholarship.country}
            </span>
            <span className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-sky-400" />
              {scholarship.degreeLevel}
            </span>
            <span className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-sky-400" />
              {scholarship.studyField}
            </span>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Main Details */}
          <div className="space-y-6 lg:col-span-8">
            <section className="card-surface p-7">
              <h2 className="font-display text-xl font-bold text-navy-900">
                Scholarship Overview
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {scholarship.description}
              </p>
            </section>

            <section className="card-surface p-7">
              <h2 className="font-display text-xl font-bold text-navy-900">
                Eligibility Requirements
              </h2>
              <ul className="mt-4 space-y-3">
                {(scholarship.eligibilityRequirements || []).map((req, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </section>

            {scholarship.benefits?.length > 0 && (
              <section className="card-surface p-7">
                <h2 className="font-display text-xl font-bold text-navy-900">
                  Funding & Scholarship Benefits
                </h2>
                <ul className="mt-4 space-y-3">
                  {scholarship.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm text-slate-700">
                      <Banknote className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="card-surface p-7">
              <h2 className="font-display text-xl font-bold text-navy-900">
                Required Application Documents
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {(scholarship.requiredDocuments || []).map((doc, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-medium text-navy-900"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-sky-600" />
                    <span>{doc}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sticky Sidebar CTA */}
          <aside className="lg:col-span-4">
            <div className="card-surface sticky top-24 p-6">
              <h3 className="font-display text-lg font-bold text-navy-900">Key Information</h3>

              <div className="mt-5 space-y-4 border-b border-slate-100 pb-5 text-sm">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Funding Type
                  </span>
                  <p className="mt-0.5 font-bold text-navy-900">{scholarship.fundingType}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Award Value
                  </span>
                  <p className="mt-0.5 font-bold text-sky-600">{scholarship.amount}</p>
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Application Deadline
                  </span>
                  <p className="mt-0.5 flex items-center gap-2 font-bold text-navy-900">
                    <Calendar className="h-4 w-4 text-sky-500" />
                    {deadlineFormatted}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  onClick={handleApply}
                  disabled={scholarship.status === 'Closed'}
                  className="btn-primary w-full py-3"
                >
                  <Send className="h-4 w-4" />
                  {scholarship.status === 'Closed' ? 'Applications Closed' : 'Apply Now'}
                </button>

                {!isAdmin && (
                  <button onClick={handleToggleSave} className="btn-outline w-full py-2.5">
                    <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-sky-500 text-sky-500' : ''}`} />
                    {isSaved ? 'Saved in Dashboard' : 'Save Scholarship'}
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default ScholarshipDetailsPage;
