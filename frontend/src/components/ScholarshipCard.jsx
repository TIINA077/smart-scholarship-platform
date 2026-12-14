import { Link } from 'react-router-dom';
import {
  MapPin,
  GraduationCap,
  Calendar,
  Banknote,
  Building2,
  Bookmark,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import StatusBadge from './StatusBadge';

const ScholarshipCard = ({ scholarship, isSaved = false, onToggleSave }) => {
  const formattedDeadline = scholarship.deadline
    ? new Date(scholarship.deadline).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Rolling';

  return (
    <article className="card-surface group flex flex-col justify-between p-6 hover:-translate-y-1 hover:border-sky-200 hover:shadow-card-hover">
      <div>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {scholarship.isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-navy-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                <Sparkles className="h-3 w-3 text-sky-400" />
                Featured
              </span>
            )}
            <StatusBadge status={scholarship.status || 'Open'} />
          </div>
          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(scholarship._id)}
              title={isSaved ? 'Remove from saved' : 'Save scholarship'}
              className={`rounded-xl border p-2 transition ${
                isSaved
                  ? 'border-sky-300 bg-sky-50 text-sky-600'
                  : 'border-slate-200 text-slate-400 hover:border-sky-200 hover:text-sky-600'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        <h3 className="mb-2 line-clamp-2 text-lg font-bold text-navy-900 transition-colors group-hover:text-sky-600">
          {scholarship.title}
        </h3>

        <div className="mb-4 flex items-center gap-2 text-sm font-medium text-slate-600">
          <Building2 className="h-4 w-4 shrink-0 text-sky-500" />
          <span className="truncate">{scholarship.university}</span>
        </div>

        <p className="mb-5 line-clamp-2 text-sm leading-relaxed text-slate-500">
          {scholarship.description}
        </p>

        <div className="mb-5 grid grid-cols-2 gap-2.5 rounded-xl bg-slate-50/90 p-3.5 text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-600" />
            <span className="truncate font-medium">{scholarship.country}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-sky-600" />
            <span className="truncate font-medium">{scholarship.degreeLevel}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Banknote className="h-3.5 w-3.5 shrink-0 text-sky-600" />
            <span className="truncate font-medium">{scholarship.fundingType}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-700">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-sky-600" />
            <span className="truncate font-medium">{formattedDeadline}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <div className="min-w-0">
          <span className="block text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Funding Value
          </span>
          <span className="block truncate text-xs font-bold text-navy-900">
            {scholarship.amount}
          </span>
        </div>
        <Link
          to={`/scholarships/${scholarship._id}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-sky-50 px-4 py-2 text-xs font-semibold text-navy-900 transition-all hover:bg-navy-900 hover:text-white"
        >
          Details
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
};

export default ScholarshipCard;
