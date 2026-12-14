import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  Send,
  UploadCloud,
  FileCheck,
  User,
  GraduationCap,
  Award,
  Building2,
  ArrowLeft,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { scholarshipAPI, applicationAPI, studentAPI } from '../services/api';
import useAuth from '../hooks/useAuth';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';

const ApplyPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const initialScholarshipId = searchParams.get('scholarshipId') || '';

  const [scholarships, setScholarships] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [scholarshipId, setScholarshipId] = useState(initialScholarshipId);

  const [personalInfo, setPersonalInfo] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: '',
    dateOfBirth: '',
    nationality: user?.country || '',
    country: user?.country || '',
    address: '',
  });

  const [educationalBackground, setEducationalBackground] = useState({
    currentInstitution: '',
    currentDegree: "Bachelor's",
    fieldOfStudy: '',
    gpa: '',
    graduationYear: '',
    honors: '',
  });

  const [academicQualifications, setAcademicQualifications] = useState({
    englishProficiency: 'IELTS',
    testScore: '',
    researchExperience: '',
    statementOfPurpose: '',
  });

  const [studyProgram, setStudyProgram] = useState({
    targetDegree: "Master's",
    preferredField: '',
    targetUniversity: '',
    preferredStartTerm: 'Fall 2027',
  });

  const [cvFile, setCvFile] = useState(null);
  const [certificateFiles, setCertificateFiles] = useState([]);
  const [transcriptFiles, setTranscriptFiles] = useState([]);

  useEffect(() => {
    const loadInitData = async () => {
      try {
        const [scholRes, profileRes] = await Promise.all([
          scholarshipAPI.getAll({ limit: 100 }),
          studentAPI.getProfile(),
        ]);

        const list = (scholRes.data.scholarships || []).filter((s) => s.status !== 'Closed');
        setScholarships(list);

        if (initialScholarshipId) {
          const found = list.find((s) => s._id === initialScholarshipId);
          if (found) {
            setStudyProgram((prev) => ({
              ...prev,
              targetDegree: found.degreeLevel,
              preferredField: found.studyField,
              targetUniversity: found.university,
            }));
          }
        }

        const p = profileRes.data.profile;
        const u = profileRes.data.user;
        if (u || p) {
          setPersonalInfo((prev) => ({
            ...prev,
            fullName: u?.fullName || prev.fullName,
            email: u?.email || prev.email,
            phone: p?.phone || '',
            nationality: p?.nationality || u?.country || '',
            country: u?.country || '',
            address: p?.address || '',
            dateOfBirth: p?.dateOfBirth ? p.dateOfBirth.slice(0, 10) : '',
          }));
          setEducationalBackground((prev) => ({
            ...prev,
            currentInstitution: p?.institution || '',
            currentDegree: p?.currentEducationLevel || "Bachelor's",
            fieldOfStudy: p?.fieldOfStudy || '',
            gpa: p?.gpa || '',
            graduationYear: p?.graduationYear || '',
          }));
        }
      } catch (err) {
        toast.error('Failed to load application form data.');
      } finally {
        setLoadingInit(false);
      }
    };
    loadInitData();
  }, [initialScholarshipId, toast]);

  const handleScholarshipChange = (selectedId) => {
    setScholarshipId(selectedId);
    const found = scholarships.find((s) => s._id === selectedId);
    if (found) {
      setStudyProgram((prev) => ({
        ...prev,
        targetDegree: found.degreeLevel,
        preferredField: found.studyField,
        targetUniversity: found.university,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!scholarshipId) {
      setError('Please select a scholarship to apply for.');
      return;
    }
    if (!cvFile) {
      setError('Please upload your Curriculum Vitae (CV).');
      return;
    }
    if (transcriptFiles.length === 0) {
      setError('Please upload at least one academic transcript.');
      return;
    }
    if (academicQualifications.statementOfPurpose.trim().length < 30) {
      setError('Please provide a Statement of Purpose of at least 30 characters.');
      return;
    }

    const formData = new FormData();
    formData.append('scholarshipId', scholarshipId);
    formData.append('personalInfo', JSON.stringify(personalInfo));
    formData.append('educationalBackground', JSON.stringify(educationalBackground));
    formData.append('academicQualifications', JSON.stringify(academicQualifications));
    formData.append('studyProgram', JSON.stringify(studyProgram));
    formData.append('cv', cvFile);

    Array.from(certificateFiles).forEach((file) => {
      formData.append('certificates', file);
    });
    Array.from(transcriptFiles).forEach((file) => {
      formData.append('transcripts', file);
    });

    setSubmitting(true);
    try {
      const { data } = await applicationAPI.submit(formData);
      toast.success(data.message || 'Application submitted successfully!');
      navigate('/my-applications');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit application.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Submit Scholarship Application"
      subtitle="Complete all sections and upload your supporting academic documents."
    >
      {loadingInit ? (
        <LoadingSpinner message="Preparing application workspace..." />
      ) : (
        <div className="mx-auto max-w-4xl space-y-6">
          <Link
            to="/scholarships"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-navy-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Scholarship Directory
          </Link>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Section 1: Scholarship & University Selection */}
            <section className="card-surface p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <Building2 className="h-5 w-5 text-sky-500" />
                <h2 className="font-display text-lg font-bold text-navy-900">
                  1. Study Program & University Selection
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Select Scholarship *
                  </label>
                  <select
                    required
                    value={scholarshipId}
                    onChange={(e) => handleScholarshipChange(e.target.value)}
                    className="input-field"
                  >
                    <option value="">-- Choose an active scholarship --</option>
                    {scholarships.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.title} — {s.university} ({s.country})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Target University *
                  </label>
                  <input
                    type="text"
                    required
                    value={studyProgram.targetUniversity}
                    onChange={(e) =>
                      setStudyProgram({ ...studyProgram, targetUniversity: e.target.value })
                    }
                    placeholder="University name"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Target Degree Level *
                  </label>
                  <input
                    type="text"
                    required
                    value={studyProgram.targetDegree}
                    onChange={(e) =>
                      setStudyProgram({ ...studyProgram, targetDegree: e.target.value })
                    }
                    placeholder="e.g. Master's"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Preferred Study Program *
                  </label>
                  <input
                    type="text"
                    required
                    value={studyProgram.preferredField}
                    onChange={(e) =>
                      setStudyProgram({ ...studyProgram, preferredField: e.target.value })
                    }
                    placeholder="e.g. Computer Science & AI"
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Preferred Intake Term *
                  </label>
                  <select
                    required
                    value={studyProgram.preferredStartTerm}
                    onChange={(e) =>
                      setStudyProgram({ ...studyProgram, preferredStartTerm: e.target.value })
                    }
                    className="input-field"
                  >
                    <option value="Fall 2027">Fall 2027</option>
                    <option value="Spring 2027">Spring 2027</option>
                    <option value="Fall 2028">Fall 2028</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Section 2: Personal Information */}
            <section className="card-surface p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <User className="h-5 w-5 text-sky-500" />
                <h2 className="font-display text-lg font-bold text-navy-900">
                  2. Personal Information
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={personalInfo.fullName}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, fullName: e.target.value })}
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
                    value={personalInfo.email}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, email: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={personalInfo.phone}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, phone: e.target.value })}
                    placeholder="+252610000000"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    required
                    value={personalInfo.dateOfBirth}
                    onChange={(e) =>
                      setPersonalInfo({ ...personalInfo, dateOfBirth: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Nationality *
                  </label>
                  <input
                    type="text"
                    required
                    value={personalInfo.nationality}
                    onChange={(e) =>
                      setPersonalInfo({ ...personalInfo, nationality: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Country of Residence *
                  </label>
                  <input
                    type="text"
                    required
                    value={personalInfo.country}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, country: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Residential Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={personalInfo.address}
                    onChange={(e) => setPersonalInfo({ ...personalInfo, address: e.target.value })}
                    placeholder="Street, City, Postal Code"
                    className="input-field"
                  />
                </div>
              </div>
            </section>

            {/* Section 3: Educational Background */}
            <section className="card-surface p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <GraduationCap className="h-5 w-5 text-sky-500" />
                <h2 className="font-display text-lg font-bold text-navy-900">
                  3. Educational Background
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Current / Previous Institution *
                  </label>
                  <input
                    type="text"
                    required
                    value={educationalBackground.currentInstitution}
                    onChange={(e) =>
                      setEducationalBackground({
                        ...educationalBackground,
                        currentInstitution: e.target.value,
                      })
                    }
                    placeholder="University or High School Name"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Current Degree / Qualification *
                  </label>
                  <select
                    required
                    value={educationalBackground.currentDegree}
                    onChange={(e) =>
                      setEducationalBackground({
                        ...educationalBackground,
                        currentDegree: e.target.value,
                      })
                    }
                    className="input-field"
                  >
                    <option value="High School">High School</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Bachelor's">Bachelor's</option>
                    <option value="Master's">Master's</option>
                    <option value="PhD">PhD</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Major / Field of Study *
                  </label>
                  <input
                    type="text"
                    required
                    value={educationalBackground.fieldOfStudy}
                    onChange={(e) =>
                      setEducationalBackground({
                        ...educationalBackground,
                        fieldOfStudy: e.target.value,
                      })
                    }
                    placeholder="e.g. Software Engineering"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Cumulative GPA / Percentage *
                  </label>
                  <input
                    type="text"
                    required
                    value={educationalBackground.gpa}
                    onChange={(e) =>
                      setEducationalBackground({ ...educationalBackground, gpa: e.target.value })
                    }
                    placeholder="e.g. 3.85 / 4.0 or 92%"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Graduation Year *
                  </label>
                  <input
                    type="text"
                    required
                    value={educationalBackground.graduationYear}
                    onChange={(e) =>
                      setEducationalBackground({
                        ...educationalBackground,
                        graduationYear: e.target.value,
                      })
                    }
                    placeholder="e.g. 2026"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Academic Honors / Distinctions
                  </label>
                  <input
                    type="text"
                    value={educationalBackground.honors}
                    onChange={(e) =>
                      setEducationalBackground({ ...educationalBackground, honors: e.target.value })
                    }
                    placeholder="Dean's List, Summa Cum Laude, etc."
                    className="input-field"
                  />
                </div>
              </div>
            </section>

            {/* Section 4: Academic Qualifications */}
            <section className="card-surface p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <Award className="h-5 w-5 text-sky-500" />
                <h2 className="font-display text-lg font-bold text-navy-900">
                  4. Academic Qualifications & Motivation
                </h2>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Language Proficiency Test
                  </label>
                  <select
                    value={academicQualifications.englishProficiency}
                    onChange={(e) =>
                      setAcademicQualifications({
                        ...academicQualifications,
                        englishProficiency: e.target.value,
                      })
                    }
                    className="input-field"
                  >
                    <option value="IELTS">IELTS</option>
                    <option value="TOEFL iBT">TOEFL iBT</option>
                    <option value="Duolingo English Test">Duolingo English Test</option>
                    <option value="Medium of Instruction Certificate">
                      Medium of Instruction Certificate
                    </option>
                    <option value="Native / Other">Native / Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Test Score (e.g. IELTS 7.5, GRE 322)
                  </label>
                  <input
                    type="text"
                    value={academicQualifications.testScore}
                    onChange={(e) =>
                      setAcademicQualifications({
                        ...academicQualifications,
                        testScore: e.target.value,
                      })
                    }
                    placeholder="Score or N/A"
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Research Experience / Publications / Projects
                  </label>
                  <textarea
                    rows={2}
                    value={academicQualifications.researchExperience}
                    onChange={(e) =>
                      setAcademicQualifications({
                        ...academicQualifications,
                        researchExperience: e.target.value,
                      })
                    }
                    placeholder="Briefly highlight key research work, internships, or capstone projects..."
                    className="input-field"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Statement of Purpose *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={academicQualifications.statementOfPurpose}
                    onChange={(e) =>
                      setAcademicQualifications({
                        ...academicQualifications,
                        statementOfPurpose: e.target.value,
                      })
                    }
                    placeholder="Explain your academic motivation, career goals, and why you are a strong fit for this scholarship..."
                    className="input-field"
                  />
                </div>
              </div>
            </section>

            {/* Section 5: Document Uploads */}
            <section className="card-surface p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <UploadCloud className="h-5 w-5 text-sky-500" />
                <h2 className="font-display text-lg font-bold text-navy-900">
                  5. Supporting Documents Upload
                </h2>
              </div>
              <p className="mb-5 text-xs text-slate-500">
                Accepted formats: PDF, DOC, DOCX, JPG, PNG (Max 10MB per file).
              </p>

              <div className="grid gap-5 md:grid-cols-3">
                <div className="rounded-2xl border border-dashed border-sky-300 bg-sky-50/40 p-4">
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-navy-900">
                    Upload CV / Resume *
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    required
                    onChange={(e) => setCvFile(e.target.files[0] || null)}
                    className="w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-navy-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-navy-800"
                  />
                  {cvFile && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <FileCheck className="h-4 w-4" />
                      {cvFile.name}
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-dashed border-sky-300 bg-sky-50/40 p-4">
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-navy-900">
                    Upload Transcripts *
                  </label>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    required
                    onChange={(e) => setTranscriptFiles(Array.from(e.target.files))}
                    className="w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-navy-900 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-navy-800"
                  />
                  {transcriptFiles.length > 0 && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <FileCheck className="h-4 w-4" />
                      {transcriptFiles.length} file(s) selected
                    </p>
                  )}
                </div>

                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-4">
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-navy-900">
                    Upload Certificates (Optional)
                  </label>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={(e) => setCertificateFiles(Array.from(e.target.files))}
                    className="w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-sky-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-sky-700"
                  />
                  {certificateFiles.length > 0 && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <FileCheck className="h-4 w-4" />
                      {certificateFiles.length} file(s) selected
                    </p>
                  )}
                </div>
              </div>
            </section>

            <div className="flex justify-end gap-3">
              <Link to="/scholarships" className="btn-outline">
                Cancel
              </Link>
              <button type="submit" disabled={submitting} className="btn-primary px-8 py-3">
                <Send className="h-4 w-4" />
                {submitting ? 'Submitting Application...' : 'Submit Application'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
};

export default ApplyPage;
