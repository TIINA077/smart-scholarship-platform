import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Globe2,
  GraduationCap,
  FileCheck2,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Users,
  Building2,
  Award,
  Quote,
  ShieldCheck,
} from 'lucide-react';
import { scholarshipAPI } from '../services/api';
import ScholarshipCard from '../components/ScholarshipCard';
import LoadingSpinner from '../components/LoadingSpinner';

const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedDegree, setSelectedDegree] = useState('');
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [filters, setFilters] = useState({ countries: [], degreeLevels: [] });
  const [stats, setStats] = useState({
    totalScholarships: 0,
    partnerCountries: 0,
    partnerUniversities: 0,
    totalStudents: 0,
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [featuredRes, latestRes, statsRes] = await Promise.all([
          scholarshipAPI.getAll({ featured: 'true', limit: 3 }),
          scholarshipAPI.getAll({ sort: 'latest', limit: 6 }),
          scholarshipAPI.getStats(),
        ]);
        setFeatured(featuredRes.data.scholarships || []);
        setLatest(latestRes.data.scholarships || []);
        setFilters(latestRes.data.filters || { countries: [], degreeLevels: [] });
        setStats(statsRes.data.stats || {});
      } catch (err) {
        console.error('Failed to load homepage scholarships:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedCountry) params.set('country', selectedCountry);
    if (selectedDegree) params.set('degreeLevel', selectedDegree);
    navigate(`/scholarships?${params.toString()}`);
  };

  const steps = [
    {
      num: '01',
      title: 'Create Student Profile',
      desc: 'Register in seconds and build your academic profile with GPA, degree level, and study interests.',
      icon: Users,
    },
    {
      num: '02',
      title: 'Discover Opportunities',
      desc: 'Search and filter verified local and international scholarships by country, field, and funding type.',
      icon: Search,
    },
    {
      num: '03',
      title: 'Apply & Upload Docs',
      desc: 'Submit structured applications online with your CV, transcripts, and certificates stored securely.',
      icon: FileCheck2,
    },
    {
      num: '04',
      title: 'Track Real-Time Status',
      desc: 'Receive instant review notifications and monitor every milestone from Pending to Approved.',
      icon: TrendingUp,
    },
  ];

  const testimonials = [
    {
      name: 'Nadia Benali',
      program: 'MSc Computer Science • ETH Zurich',
      quote:
        'SmartScholar simplified my entire fellowship search. Uploading my transcripts and tracking the committee review status in one dashboard gave me total peace of mind.',
    },
    {
      name: 'Daniel Okafor',
      program: 'MEng Autonomous Systems • TU Munich',
      quote:
        'Filtering by full funding and engineering saved me weeks of manual research. I applied to three matched programs and secured my DAAD scholarship offer.',
    },
    {
      name: 'Sophia Chen',
      program: 'BCom Finance • University of Toronto',
      quote:
        'The checklist of required documents and instant status alerts kept me ahead of every deadline. It feels like a modern academic command center.',
    },
  ];

  return (
    <div>
      {/* 1. Modern Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 py-20 text-white lg:py-28">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-80 w-80 rounded-full bg-sky-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-4 py-1.5 text-xs font-semibold text-sky-300">
                <Sparkles className="h-3.5 w-3.5" />
                Verified Local & International Scholarship Portal
              </div>
              <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Unlock Your Global <span className="text-sky-400">Academic Future</span> With Smart
                Funding.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Connect directly with prestigious local grants and international university
                scholarships. Search verified funding, submit digital applications with documents,
                and track real-time review decisions.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link to="/scholarships" className="btn-sky px-6 py-3.5 text-sm">
                  Explore Scholarships
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  Create Student Account
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-6 text-xs font-medium text-slate-300">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-sky-400" />
                  100% Free for Students
                </span>
                <span className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-sky-400" />
                  Secure Document Upload
                </span>
                <span className="flex items-center gap-2">
                  <Globe2 className="h-4 w-4 text-sky-400" />
                  Local & Global Universities
                </span>
              </div>
            </div>

            {/* Hero Showcase Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md shadow-2xl">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                      Platform Snapshot
                    </p>
                    <h3 className="text-xl font-bold text-white">Live Opportunity Index</h3>
                  </div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-500 text-white">
                    <GraduationCap className="h-6 w-6" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <div className="rounded-2xl bg-navy-950/60 p-4">
                    <p className="text-2xl font-extrabold text-sky-400">
                      {stats.totalScholarships || 10}+
                    </p>
                    <p className="mt-1 text-xs text-slate-300">Active Scholarships</p>
                  </div>
                  <div className="rounded-2xl bg-navy-950/60 p-4">
                    <p className="text-2xl font-extrabold text-white">
                      {stats.partnerUniversities || 10}+
                    </p>
                    <p className="mt-1 text-xs text-slate-300">Partner Universities</p>
                  </div>
                  <div className="rounded-2xl bg-navy-950/60 p-4">
                    <p className="text-2xl font-extrabold text-white">
                      {stats.partnerCountries || 9}+
                    </p>
                    <p className="mt-1 text-xs text-slate-300">Study Destinations</p>
                  </div>
                  <div className="rounded-2xl bg-navy-950/60 p-4">
                    <p className="text-2xl font-extrabold text-sky-400">100%</p>
                    <p className="mt-1 text-xs text-slate-300">Digital Tracking</p>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-sky-400/20 bg-sky-500/10 p-4 text-xs text-sky-100">
                  <strong className="block text-sm text-white">Next Cycle Open Now</strong>
                  Submit your CV, academic transcripts, and certificates directly through your
                  student dashboard.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Search Scholarships Section */}
      <section className="relative z-10 -mt-9 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6">
          <form onSubmit={handleSearchSubmit} className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, university, or study field..."
                className="input-field pl-10"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="input-field"
                aria-label="Filter by country"
              >
                <option value="">All Countries</option>
                {(filters.countries || []).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedDegree}
                onChange={(e) => setSelectedDegree(e.target.value)}
                className="input-field"
                aria-label="Filter by degree level"
              >
                <option value="">All Degrees</option>
                {(filters.degreeLevels || []).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <button type="submit" className="btn-primary w-full py-2.5">
                Find Grants
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 3. Website Introduction */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
              Welcome to SmartScholar
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
              Bridging Talent With Opportunity Across Borders
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Finding legitimate scholarships often means navigating fragmented university websites
              and unclear deadlines. SmartScholar centralizes local merit awards and international
              fellowships into one intelligent, transparent platform.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-4">
                <Award className="mb-2 h-6 w-6 text-sky-600" />
                <h3 className="text-sm font-bold text-navy-900">Curated Merit Awards</h3>
                <p className="mt-1 text-xs text-slate-600">
                  Full-ride fellowships, tuition waivers, and research grants verified by admins.
                </p>
              </div>
              <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-4">
                <Building2 className="mb-2 h-6 w-6 text-sky-600" />
                <h3 className="text-sm font-bold text-navy-900">Unified Application Flow</h3>
                <p className="mt-1 text-xs text-slate-600">
                  Apply directly online, upload PDF transcripts, and get real-time status updates.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-gradient-to-br from-sky-50 to-white p-8 shadow-card">
            <h3 className="font-display text-xl font-bold text-navy-900">
              Why Students & Institutions Trust Us
            </h3>
            <ul className="mt-5 space-y-4">
              {[
                'Structured eligibility checklists and required document lists before you apply',
                'Instant notification alerts when administrators review or update your submission',
                'Dedicated Student & Admin portals backed by role-based JWT security',
                'Bookmark scholarships to compare funding coverage and deadlines effortlessly',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sky-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-navy-900 hover:text-sky-600"
              >
                Learn more about our mission <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Scholarships */}
      <section className="bg-slate-50/80 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
                Top Picks
              </span>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-navy-900">
                Featured Scholarships
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                High-impact fully funded fellowships and merit awards currently accepting applicants.
              </p>
            </div>
            <Link to="/scholarships?featured=true" className="btn-outline shrink-0">
              View All Featured
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner message="Loading featured scholarships..." />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((scholarship) => (
                <ScholarshipCard key={scholarship._id} scholarship={scholarship} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Latest Scholarships */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
                Recently Added
              </span>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-navy-900">
                Latest Scholarships
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Fresh local and international funding opportunities added to our database.
              </p>
            </div>
            <Link to="/scholarships" className="btn-primary shrink-0">
              Browse All Scholarships
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <LoadingSpinner message="Loading latest scholarships..." />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {latest.map((scholarship) => (
                <ScholarshipCard key={scholarship._id} scholarship={scholarship} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. How It Works */}
      <section className="bg-navy-900 py-18 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
              Simple 4-Step Process
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-white sm:text-4xl">
              How SmartScholar Works
            </h2>
            <p className="mt-3 text-sm text-slate-300">
              From profile creation to final award decision, everything happens cleanly in one place.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="rounded-2xl border border-navy-700 bg-navy-800/60 p-6 transition hover:border-sky-400/50 hover:bg-navy-800"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-display text-2xl font-extrabold text-navy-600">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Statistics Section */}
      <section className="border-b border-slate-100 bg-sky-50/70 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 text-center sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl bg-white p-6 shadow-card">
              <p className="font-display text-4xl font-extrabold text-navy-900">
                {stats.totalScholarships || 10}+
              </p>
              <p className="mt-1 text-sm font-semibold text-sky-600">Verified Scholarships</p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-card">
              <p className="font-display text-4xl font-extrabold text-navy-900">
                {stats.partnerUniversities || 10}+
              </p>
              <p className="mt-1 text-sm font-semibold text-sky-600">Partner Universities</p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-card">
              <p className="font-display text-4xl font-extrabold text-navy-900">
                {stats.partnerCountries || 9}+
              </p>
              <p className="mt-1 text-sm font-semibold text-sky-600">Countries Covered</p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-card">
              <p className="font-display text-4xl font-extrabold text-navy-900">
                {stats.totalStudents || 1}+
              </p>
              <p className="mt-1 text-sm font-semibold text-sky-600">Registered Scholars</p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Testimonials */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
              Student Voices
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-navy-900">
              Success Stories From Our Scholars
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.name} className="card-surface flex flex-col justify-between p-6">
                <div>
                  <Quote className="mb-4 h-8 w-8 text-sky-400" />
                  <p className="text-sm leading-relaxed text-slate-600">"{t.quote}"</p>
                </div>
                <div className="mt-6 border-t border-slate-100 pt-4">
                  <p className="text-sm font-bold text-navy-900">{t.name}</p>
                  <p className="text-xs font-medium text-sky-600">{t.program}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Call-to-Action Section */}
      <section className="px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-navy-900 via-navy-800 to-sky-700 px-6 py-12 text-white shadow-xl sm:px-12 lg:flex lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
              Ready to Fund Your Next Academic Degree?
            </h2>
            <p className="mt-2 text-sm text-sky-100 sm:text-base">
              Create your free student account today, upload your academic credentials once, and
              apply to leading universities worldwide.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 lg:mt-0">
            <Link
              to="/register"
              className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-navy-900 shadow transition hover:bg-sky-50"
            >
              Get Started Free
            </Link>
            <Link
              to="/scholarships"
              className="rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/20"
            >
              Browse Grants
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
