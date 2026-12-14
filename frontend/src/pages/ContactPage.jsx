import { useState } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Globe,
  Linkedin,
  Twitter,
  Facebook,
  CheckCircle2,
} from 'lucide-react';
import { contactAPI } from '../services/api';
import { useToast } from '../context/ToastContext';

const ContactPage = () => {
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await contactAPI.submit(form);
      toast.success(data.message);
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to send your message.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50/60 py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-600">
            Support & Inquiries
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
            Contact SmartScholar Team
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
            Have questions about scholarship eligibility, document uploads, or university
            partnerships? Reach out to our dedicated support specialists.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Information */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl bg-navy-900 p-8 text-white shadow-xl">
              <h2 className="font-display text-2xl font-bold">Get in Touch</h2>
              <p className="mt-2 text-sm text-slate-300">
                Our admissions guidance desk operates Monday through Friday, 9:00 AM – 6:00 PM UTC.
              </p>

              <div className="mt-8 space-y-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Email Address
                    </p>
                    <a
                      href="mailto:admissions@smartscholarship.edu"
                      className="text-sm font-semibold text-white hover:text-sky-300"
                    >
                      admissions@smartscholarship.edu
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Phone Number
                    </p>
                    <a
                      href="tel:+18005550194"
                      className="text-sm font-semibold text-white hover:text-sky-300"
                    >
                      +25261999999
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-400">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Office Location
                    </p>
                    <p className="text-sm font-semibold text-white">
                      Academic Innovation Tower, Suite 400, Global Education District
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 border-t border-navy-800 pt-6">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Connect With Us
                </p>
                <div className="flex items-center gap-3">
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LinkedIn"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-800 text-sky-300 transition hover:bg-sky-500 hover:text-white"
                  >
                    <Linkedin className="h-4 w-4" />
                  </a>
                  <a
                    href="https://twitter.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Twitter"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-800 text-sky-300 transition hover:bg-sky-500 hover:text-white"
                  >
                    <Twitter className="h-4 w-4" />
                  </a>
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Facebook"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-800 text-sky-300 transition hover:bg-sky-500 hover:text-white"
                  >
                    <Facebook className="h-4 w-4" />
                  </a>
                  <a
                    href="https://smartscholarship.edu"
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Website"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-800 text-sky-300 transition hover:bg-sky-500 hover:text-white"
                  >
                    <Globe className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="card-surface p-8">
              <h2 className="font-display text-2xl font-bold text-navy-900">Send Us a Message</h2>
              <p className="mt-1 text-sm text-slate-500">
                Fill out the form below and we will store and route your inquiry immediately.
              </p>

              {submitted && (
                <div className="mt-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  <span>Your message has been received! Thank you for contacting SmartScholar.</span>
                </div>
              )}

              {error && (
                <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your full name"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="input-field"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Scholarship inquiry, application support, etc."
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Message *
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Write your question or feedback in detail..."
                    className="input-field"
                  />
                </div>

                <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                  <Send className="h-4 w-4" />
                  {submitting ? 'Sending Message...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
