import { Link } from 'react-router-dom';
import { GraduationCap, Mail, Phone, MapPin, Globe, ArrowUpRight } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="border-t border-navy-800 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500 text-white">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <span className="block font-display text-lg font-extrabold text-white">
                  Smart<span className="text-sky-400">Scholar</span>
                </span>
                <span className="text-xs text-slate-400">Academic Opportunity Hub</span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              Connecting ambitious students with verified local and international scholarships,
              streamlined digital applications, and transparent status tracking.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Platform
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/scholarships" className="transition hover:text-sky-400">
                  Browse Scholarships
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition hover:text-sky-400">
                  About Us & Mission
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-sky-400">
                  Contact & Support
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-sky-400">
                  Student Registration
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Portals
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="inline-flex items-center gap-1 transition hover:text-sky-400">
                  Student Login <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="transition hover:text-sky-400">
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link to="/my-applications" className="transition hover:text-sky-400">
                  Track Applications
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="transition hover:text-sky-400">
                  Administrator Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">
              Contact Info
            </h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>admissions@smartscholarship.edu</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>+252619098847</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>Academic Innovation Tower, Suite 400</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Globe className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                <span>Serving 45+ Partner Countries</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-navy-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} SmartScholar Platform. All rights reserved.</p>
          <p>Built for transparent merit-based educational access.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
