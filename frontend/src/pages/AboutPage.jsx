import { Link } from 'react-router-dom';
import {
  Target,
  Eye,
  Compass,
  ShieldCheck,
  Globe2,
  FileCheck2,
  BellRing,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

const AboutPage = () => {
  const goals = [
    'Eliminate information asymmetry between students and global funding bodies.',
    'Provide a unified digital submission workflow for both local and international awards.',
    'Ensure fair, merit-based evaluation with structured document verification.',
    'Empower students with real-time transparency at every stage of the review cycle.',
  ];

  const services = [
    {
      title: 'Smart Scholarship Discovery',
      desc: 'Advanced multi-criteria search across country, university, degree level, study field, and funding coverage.',
      icon: Globe2,
    },
    {
      title: 'Digital Application Portal',
      desc: 'Guided multi-section application forms with encrypted upload support for CVs, transcripts, and certificates.',
      icon: FileCheck2,
    },
    {
      title: 'Real-Time Status & Alerts',
      desc: 'Automated student notifications whenever an admissions officer reviews, approves, or comments on an application.',
      icon: BellRing,
    },
    {
      title: 'Institution & Admin Management',
      desc: 'Dedicated administrative console to publish opportunities, verify documents, and export analytics reports.',
      icon: ShieldCheck,
    },
  ];

  return (
    <div>
      {/* Header Banner */}
      <section className="bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-sky-500/15 px-3.5 py-1 text-xs font-semibold text-sky-300">
            <GraduationCap className="h-4 w-4" />
            About SmartScholar
          </span>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-extrabold sm:text-5xl">
            Democratizing Access to Global Higher Education
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">
            SmartScholar is a modern full-stack educational technology platform built to connect
            deserving students with local and international scholarships through transparent digital
            workflows.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="card-surface border-t-4 border-t-sky-500 p-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-navy-900">Our Mission</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              To simplify scholarship discovery and streamline application management so talented
              students from every background can access life-changing academic funding without
              administrative barriers.
            </p>
          </div>

          <div className="card-surface border-t-4 border-t-navy-900 p-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-900">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="font-display text-2xl font-bold text-navy-900">Our Vision</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              A connected educational ecosystem where financial constraints never limit academic
              potential, and every university scholarship program operates with speed, clarity, and
              integrity.
            </p>
          </div>
        </div>
      </section>

      {/* Our Goals & Why Choose Us */}
      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="rounded-3xl bg-white p-8 shadow-card">
              <div className="mb-4 flex items-center gap-3">
                <Compass className="h-6 w-6 text-sky-600" />
                <h2 className="font-display text-2xl font-bold text-navy-900">Our Core Goals</h2>
              </div>
              <ul className="mt-5 space-y-4">
                {goals.map((goal) => (
                  <li key={goal} className="flex items-start gap-3 text-sm text-slate-600">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-sky-500" />
                    <span>{goal}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl bg-navy-900 p-8 text-white shadow-card">
              <h2 className="font-display text-2xl font-bold">Why Choose SmartScholar?</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Unlike static scholarship blogs filled with broken external links, SmartScholar is an
                end-to-end management system:
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-navy-800/80 p-4">
                  <p className="text-lg font-bold text-sky-400">Verified Listings</p>
                  <p className="mt-1 text-xs text-slate-300">
                    Curated funding data managed directly by platform administrators.
                  </p>
                </div>
                <div className="rounded-2xl bg-navy-800/80 p-4">
                  <p className="text-lg font-bold text-sky-400">Centralized Docs</p>
                  <p className="mt-1 text-xs text-slate-300">
                    Upload CVs, transcripts, and certificates directly into each submission.
                  </p>
                </div>
                <div className="rounded-2xl bg-navy-800/80 p-4">
                  <p className="text-lg font-bold text-sky-400">Live Tracking</p>
                  <p className="mt-1 text-xs text-slate-300">
                    Visual timeline showing Pending, Under Review, and Decision stages.
                  </p>
                </div>
                <div className="rounded-2xl bg-navy-800/80 p-4">
                  <p className="text-lg font-bold text-sky-400">Role Security</p>
                  <p className="mt-1 text-xs text-slate-300">
                    Protected student data with JWT authentication and bcrypt encryption.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Services */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
            What We Offer
          </span>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-navy-900">Our Services</h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((srv) => {
            const Icon = srv.icon;
            return (
              <div key={srv.title} className="card-surface p-6 hover:-translate-y-1 hover:shadow-card-hover">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-navy-900">{srv.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{srv.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <Link to="/scholarships" className="btn-primary px-7 py-3">
            Explore Available Scholarships
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
