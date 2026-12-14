import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, Award } from 'lucide-react';
import { scholarshipAPI, studentAPI } from '../services/api';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import ScholarshipCard from '../components/ScholarshipCard';
import LoadingSpinner from '../components/LoadingSpinner';

const ScholarshipsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isStudent } = useAuth();
  const toast = useToast();

  const [scholarships, setScholarships] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [filterMeta, setFilterMeta] = useState({
    countries: [],
    universities: [],
    degreeLevels: [],
    studyFields: [],
    fundingTypes: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({
    q: searchParams.get('q') || '',
    country: searchParams.get('country') || '',
    university: searchParams.get('university') || '',
    degreeLevel: searchParams.get('degreeLevel') || '',
    studyField: searchParams.get('studyField') || '',
    fundingType: searchParams.get('fundingType') || '',
    featured: searchParams.get('featured') || '',
    sort: searchParams.get('sort') || 'latest',
  });

  const fetchScholarships = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(activeFilters).filter(([, val]) => String(val).trim() !== '')
      );
      const { data } = await scholarshipAPI.getAll(cleanParams);
      setScholarships(data.scholarships || []);
      if (data.filters) setFilterMeta(data.filters);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load scholarships right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchScholarships(filters);
  }, [fetchScholarships, filters]);

  useEffect(() => {
    const loadSaved = async () => {
      if (!isStudent) return;
      try {
        const { data } = await studentAPI.getSaved();
        setSavedIds(new Set((data.savedScholarships || []).map((s) => s._id)));
      } catch {
        // Silent fallback
      }
    };
    loadSaved();
  }, [isStudent]);

  const updateFilter = (key, value) => {
    const updated = { ...filters, [key]: value };
    setFilters(updated);
    const nextParams = new URLSearchParams();
    Object.entries(updated).forEach(([k, v]) => {
      if (v && !(k === 'sort' && v === 'latest')) nextParams.set(k, v);
    });
    setSearchParams(nextParams);
  };

  const resetFilters = () => {
    const cleared = {
      q: '',
      country: '',
      university: '',
      degreeLevel: '',
      studyField: '',
      fundingType: '',
      featured: '',
      sort: 'latest',
    };
    setFilters(cleared);
    setSearchParams({});
  };

  const handleToggleSave = async (scholarshipId) => {
    try {
      const { data } = await studentAPI.toggleSaved(scholarshipId);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (data.saved) next.add(scholarshipId);
        else next.delete(scholarshipId);
        return next;
      });
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update saved scholarship.');
    }
  };

  return (
    <div className="bg-slate-50/50 py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 rounded-3xl bg-gradient-to-r from-navy-900 to-navy-800 p-8 text-white shadow-lg">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/20 px-3 py-1 text-xs font-semibold text-sky-300">
                <Award className="h-3.5 w-3.5" />
                Live Scholarship Directory
              </span>
              <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
                Explore Scholarships
              </h1>
              <p className="mt-1.5 text-sm text-slate-300">
                Search and filter local and international scholarships tailored to your academic goals.
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-3 text-center backdrop-blur-sm">
              <span className="block text-2xl font-extrabold text-sky-400">
                {scholarships.length}
              </span>
              <span className="text-xs font-medium text-slate-200">Matching Opportunities</span>
            </div>
          </div>
        </div>

        {/* Search & Multi-Filters Bar */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
              <SlidersHorizontal className="h-4 w-4 text-sky-500" />
              Search & Filter Criteria
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition hover:text-navy-900"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All Filters
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={filters.q}
                onChange={(e) => updateFilter('q', e.target.value)}
                placeholder="Search scholarship title, keyword, or field..."
                className="input-field pl-10"
              />
            </div>

            <select
              value={filters.country}
              onChange={(e) => updateFilter('country', e.target.value)}
              className="input-field"
              aria-label="Filter by country"
            >
              <option value="">All Countries</option>
              {filterMeta.countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={filters.university}
              onChange={(e) => updateFilter('university', e.target.value)}
              className="input-field"
              aria-label="Filter by university"
            >
              <option value="">All Universities</option>
              {filterMeta.universities.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>

            <select
              value={filters.degreeLevel}
              onChange={(e) => updateFilter('degreeLevel', e.target.value)}
              className="input-field"
              aria-label="Filter by degree level"
            >
              <option value="">All Degree Levels</option>
              {filterMeta.degreeLevels.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={filters.studyField}
              onChange={(e) => updateFilter('studyField', e.target.value)}
              className="input-field"
              aria-label="Filter by study field"
            >
              <option value="">All Study Fields</option>
              {filterMeta.studyFields.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>

            <select
              value={filters.fundingType}
              onChange={(e) => updateFilter('fundingType', e.target.value)}
              className="input-field"
              aria-label="Filter by funding type"
            >
              <option value="">All Funding Types</option>
              {filterMeta.fundingTypes.map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>

            <select
              value={filters.sort}
              onChange={(e) => updateFilter('sort', e.target.value)}
              className="input-field"
              aria-label="Sort scholarships"
            >
              <option value="latest">Sort: Latest Added</option>
              <option value="deadline">Sort: Closest Deadline</option>
              <option value="popular">Sort: Most Viewed</option>
            </select>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <LoadingSpinner message="Fetching scholarships from database..." />
        ) : error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
            {error}
          </div>
        ) : scholarships.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-card">
            <p className="text-lg font-bold text-navy-900">No Matching Scholarships Found</p>
            <p className="mt-2 text-sm text-slate-500">
              Try adjusting your search keywords or clearing some filter selections.
            </p>
            <button onClick={resetFilters} className="btn-primary mt-5">
              Show All Scholarships
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {scholarships.map((item) => (
              <ScholarshipCard
                key={item._id}
                scholarship={item}
                isSaved={savedIds.has(item._id)}
                onToggleSave={isStudent ? handleToggleSave : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ScholarshipsPage;
