import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  FileText,
  Upload,
  Eye,
  Printer,
  Download,
  Edit3,
  Send,
  ShieldCheck,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import FirebaseSetupBanner from '../components/common/FirebaseSetupBanner';
import FloatingActions from '../components/common/FloatingActions';
import MadrasaLogo from '../components/common/MadrasaLogo';
import PrintableAdmissionForm from '../components/common/PrintableAdmissionForm';
import { useToast } from '../contexts/ToastContext';
import { useDemo } from '../contexts/DemoContext';
import { isFirebaseConfigured } from '../firebase/config';
import { fetchPublicPrograms } from '../services/publicService';
import { submitAdmissionApplication } from '../services/admissionService';
import {
  validateAadhaarOptional,
  validateEmail,
  validateFile,
  validatePhone,
  validatePinCode
} from '../utils/validators';
import { downloadElementAsPdf } from '../utils/pdfGenerator';

const INITIAL_FORM = {
  studentName: '',
  dob: '',
  gender: 'Male',
  bloodGroup: '',
  idProofType: 'Birth Certificate / School ID',
  aadhaarNumber: '',
  aadhaarConsentGiven: false,
  address: '',
  city: 'Malegaon',
  state: 'Maharashtra',
  pinCode: '',

  fatherName: '',
  motherName: '',
  guardianName: '',
  mobile: '',
  alternateMobile: '',
  email: '',
  occupation: '',

  previousSchool: '',
  previousClass: '',
  previousQualification: '',
  academicDetails: '',
  applyingFor: ''
};

const DOC_FIELDS = [
  { key: 'studentPhoto', label: 'Student Photograph', accept: 'image/jpeg,image/png,image/webp', required: true, allowPdf: false },
  { key: 'birthCertificate', label: 'Birth Certificate', accept: 'image/*,application/pdf', required: true, allowPdf: true },
  { key: 'previousMarksheet', label: 'Previous Marksheet', accept: 'image/*,application/pdf', required: false, allowPdf: true },
  { key: 'transferCertificate', label: 'Transfer Certificate (TC)', accept: 'image/*,application/pdf', required: false, allowPdf: true },
  { key: 'aadhaarDocument', label: 'Aadhaar Document (Optional — only with consent)', accept: 'image/*,application/pdf', required: false, allowPdf: true },
  { key: 'otherDocument', label: 'Other Supporting Document', accept: 'image/*,application/pdf', required: false, allowPdf: true }
];

export default function AdmissionPage() {
  const [searchParams] = useSearchParams();
  const preselectedProgram = searchParams.get('program') || '';

  const [programs, setPrograms] = useState([]);
  const [form, setForm] = useState({ ...INITIAL_FORM, applyingFor: preselectedProgram });
  const [files, setFiles] = useState({});
  const [photoPreview, setPhotoPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState('form'); // 'form' | 'preview' | 'submitted'
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState(null);
  const printableRef = useRef(null);

  const toast = useToast();
  const { demoEnabled, demoStore } = useDemo();

  useEffect(() => {
    fetchPublicPrograms().then((list) => {
      const effective = list.length > 0 ? list : !isFirebaseConfigured && demoEnabled ? demoStore.programs : [];
      setPrograms(effective);
      if (!form.applyingFor && effective.length > 0) {
        setForm((prev) => ({ ...prev, applyingFor: effective[0].title }));
      }
    });
  }, []);

  const handleFieldChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (key, allowPdf, file) => {
    if (!file) {
      setFiles((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      if (key === 'studentPhoto') setPhotoPreview('');
      return;
    }

    const check = validateFile(file, { allowPdf });
    if (!check.valid) {
      toast.error(check.error);
      return;
    }

    setFiles((prev) => ({ ...prev, [key]: file }));
    if (key === 'studentPhoto') {
      setPhotoPreview(URL.createObjectURL(file));
    }
    setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validateAll = () => {
    const e = {};
    if (!form.studentName.trim()) e.studentName = 'Student full name is required.';
    if (!form.dob) e.dob = 'Date of birth is required.';
    if (!form.address.trim()) e.address = 'Residential address is required.';
    if (!form.city.trim()) e.city = 'City is required.';
    if (!form.state.trim()) e.state = 'State is required.';
    if (!validatePinCode(form.pinCode)) e.pinCode = 'Enter a valid 6-digit PIN code.';

    if (!form.fatherName.trim()) e.fatherName = "Father's name is required.";
    if (!form.motherName.trim()) e.motherName = "Mother's name is required.";
    if (!validatePhone(form.mobile)) e.mobile = 'Enter a valid 10-digit parent mobile number.';
    if (form.alternateMobile && !validatePhone(form.alternateMobile)) {
      e.alternateMobile = 'Invalid alternate mobile number.';
    }
    if (form.email && !validateEmail(form.email)) e.email = 'Invalid email address.';

    if (!form.applyingFor.trim()) e.applyingFor = 'Please select the course / class applying for.';

    if (form.aadhaarNumber && !validateAadhaarOptional(form.aadhaarNumber)) {
      e.aadhaarNumber = 'Aadhaar must be 12 digits if provided.';
    }
    if ((form.aadhaarNumber || files.aadhaarDocument) && !form.aadhaarConsentGiven) {
      e.aadhaarConsentGiven = 'Parent consent is required if submitting optional Aadhaar details.';
    }

    if (!files.studentPhoto) e.studentPhoto = 'Student photograph is required.';
    if (!files.birthCertificate) e.birthCertificate = 'Birth certificate is required.';

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleGoPreview = (e) => {
    e.preventDefault();
    if (!validateAll()) {
      toast.error('Please review the highlighted required fields.');
      return;
    }
    setStep('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitFinal = async () => {
    setSubmitting(true);
    try {
      const saved = await submitAdmissionApplication(form, files);
      setSubmittedApp(saved);
      setStep('submitted');
      toast.success(`Application ${saved.applicationId} submitted successfully!`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      toast.error(err.message || 'Submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      await downloadElementAsPdf(
        printableRef.current,
        `Admission-${submittedApp?.applicationId || 'Preview'}.pdf`
      );
      toast.success('Admission form PDF downloaded.');
    } catch (err) {
      toast.error(err.message || 'Unable to generate PDF.');
    }
  };

  const previewAppObj = submittedApp || {
    ...form,
    applicationId: 'PREVIEW-DRAFT',
    studentPhotoUrl: photoPreview,
    documents: Object.fromEntries(
      Object.entries(files).map(([k, f]) => [k, { name: f.name }])
    )
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <FirebaseSetupBanner />
      <div className="no-print">
        <Navbar />
      </div>

      <main className="container section-pad" style={{ flex: 1, paddingTop: '2.5rem' }}>
        <div className="no-print" style={{ marginBottom: '1.75rem' }}>
          <Link
            to="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.88rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              marginBottom: '1rem'
            }}
          >
            <ArrowLeft size={16} /> Return to Homepage
          </Link>

          <div
            className="card card-gold"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
              background: 'linear-gradient(135deg, #101F43 0%, #09142E 100%)',
              color: '#FFFFFF'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <MadrasaLogo size={72} />
              <div>
                <span className="badge badge-gold" style={{ marginBottom: '0.35rem' }}>
                  Online Admission Portal • 2026
                </span>
                <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(1.5rem, 3vw, 2.15rem)', margin: 0 }}>
                  Madrasa Al Shaikh Mahfooz Qasmi
                </h1>
                <p style={{ color: '#CBD5E1', margin: 0, fontSize: '0.88rem' }}>
                  Malegaon, Maharashtra • Secure Digital Admission Application
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
              {['1. Fill Form', '2. Preview & Edit', '3. Print / PDF'].map((label, idx) => {
                const active =
                  (idx === 0 && step === 'form') ||
                  (idx === 1 && step === 'preview') ||
                  (idx === 2 && step === 'submitted');
                return (
                  <span
                    key={label}
                    className={`badge ${active ? 'badge-gold' : 'badge-info'}`}
                    style={{ padding: '0.4rem 0.8rem' }}
                  >
                    {label}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* STEP 1: FORM */}
        {step === 'form' && (
          <form onSubmit={handleGoPreview} style={{ display: 'grid', gap: '1.75rem' }}>
            {/* Personal Information */}
            <section className="card card-gold">
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                1. Student Personal Information
              </h2>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">
                    Student Full Name <span className="req">*</span>
                  </label>
                  <input
                    className="form-control"
                    value={form.studentName}
                    onChange={(e) => handleFieldChange('studentName', e.target.value)}
                    placeholder="As per Birth Certificate"
                  />
                  {errors.studentName && <span className="form-error">{errors.studentName}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Date of Birth <span className="req">*</span>
                  </label>
                  <input
                    type="date"
                    className="form-control"
                    value={form.dob}
                    onChange={(e) => handleFieldChange('dob', e.target.value)}
                  />
                  {errors.dob && <span className="form-error">{errors.dob}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Gender <span className="req">*</span>
                  </label>
                  <select
                    className="form-control"
                    value={form.gender}
                    onChange={(e) => handleFieldChange('gender', e.target.value)}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Blood Group (Optional)</label>
                  <select
                    className="form-control"
                    value={form.bloodGroup}
                    onChange={(e) => handleFieldChange('bloodGroup', e.target.value)}
                  >
                    <option value="">Select (Optional)</option>
                    {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Identification Proof Option</label>
                  <select
                    className="form-control"
                    value={form.idProofType}
                    onChange={(e) => handleFieldChange('idProofType', e.target.value)}
                  >
                    <option value="Birth Certificate / School ID">Birth Certificate / School ID (Recommended)</option>
                    <option value="Passport / Ration Card">Passport / Ration Card</option>
                    <option value="Aadhaar (Optional with Consent)">Aadhaar (Optional, only if required)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Aadhaar Number (Optional)</label>
                  <input
                    className="form-control"
                    value={form.aadhaarNumber}
                    onChange={(e) => handleFieldChange('aadhaarNumber', e.target.value)}
                    placeholder="12-digit number (only if needed)"
                    maxLength={14}
                  />
                  {errors.aadhaarNumber && <span className="form-error">{errors.aadhaarNumber}</span>}
                </div>

                <div className="form-group full-width">
                  <label className="form-label">
                    Residential Address <span className="req">*</span>
                  </label>
                  <input
                    className="form-control"
                    value={form.address}
                    onChange={(e) => handleFieldChange('address', e.target.value)}
                    placeholder="House No., Street, Mohalla / Locality"
                  />
                  {errors.address && <span className="form-error">{errors.address}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    City <span className="req">*</span>
                  </label>
                  <input
                    className="form-control"
                    value={form.city}
                    onChange={(e) => handleFieldChange('city', e.target.value)}
                  />
                  {errors.city && <span className="form-error">{errors.city}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    State <span className="req">*</span>
                  </label>
                  <input
                    className="form-control"
                    value={form.state}
                    onChange={(e) => handleFieldChange('state', e.target.value)}
                  />
                  {errors.state && <span className="form-error">{errors.state}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    PIN Code <span className="req">*</span>
                  </label>
                  <input
                    className="form-control"
                    value={form.pinCode}
                    onChange={(e) => handleFieldChange('pinCode', e.target.value)}
                    placeholder="423203"
                    maxLength={6}
                  />
                  {errors.pinCode && <span className="form-error">{errors.pinCode}</span>}
                </div>
              </div>
            </section>

            {/* Parent / Guardian Information */}
            <section className="card card-gold">
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                2. Parent / Guardian Information
              </h2>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">
                    Father’s Name <span className="req">*</span>
                  </label>
                  <input
                    className="form-control"
                    value={form.fatherName}
                    onChange={(e) => handleFieldChange('fatherName', e.target.value)}
                  />
                  {errors.fatherName && <span className="form-error">{errors.fatherName}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Mother’s Name <span className="req">*</span>
                  </label>
                  <input
                    className="form-control"
                    value={form.motherName}
                    onChange={(e) => handleFieldChange('motherName', e.target.value)}
                  />
                  {errors.motherName && <span className="form-error">{errors.motherName}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Guardian Name (If Applicable)</label>
                  <input
                    className="form-control"
                    value={form.guardianName}
                    onChange={(e) => handleFieldChange('guardianName', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Parent Mobile Number <span className="req">*</span>
                  </label>
                  <input
                    className="form-control"
                    value={form.mobile}
                    onChange={(e) => handleFieldChange('mobile', e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                  />
                  {errors.mobile && <span className="form-error">{errors.mobile}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Alternate Mobile Number</label>
                  <input
                    className="form-control"
                    value={form.alternateMobile}
                    onChange={(e) => handleFieldChange('alternateMobile', e.target.value)}
                  />
                  {errors.alternateMobile && <span className="form-error">{errors.alternateMobile}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    value={form.email}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    placeholder="parent@example.com"
                  />
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Parent Occupation</label>
                  <input
                    className="form-control"
                    value={form.occupation}
                    onChange={(e) => handleFieldChange('occupation', e.target.value)}
                  />
                </div>
              </div>
            </section>

            {/* Educational Information */}
            <section className="card card-gold">
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                3. Educational Information
              </h2>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">
                    Applying For Course / Class <span className="req">*</span>
                  </label>
                  {programs.length > 0 ? (
                    <select
                      className="form-control"
                      value={form.applyingFor}
                      onChange={(e) => handleFieldChange('applyingFor', e.target.value)}
                    >
                      <option value="">Select Course / Program</option>
                      {programs.map((p) => (
                        <option key={p.id} value={p.title}>{p.title}</option>
                      ))}
                    </select>
                  ) : (
                    <input
                      className="form-control"
                      value={form.applyingFor}
                      onChange={(e) => handleFieldChange('applyingFor', e.target.value)}
                      placeholder="e.g., Nazira Quran / Hifz-ul-Quran / Alimiyat"
                    />
                  )}
                  {errors.applyingFor && <span className="form-error">{errors.applyingFor}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Previous School / Madrasa</label>
                  <input
                    className="form-control"
                    value={form.previousSchool}
                    onChange={(e) => handleFieldChange('previousSchool', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Previous Class</label>
                  <input
                    className="form-control"
                    value={form.previousClass}
                    onChange={(e) => handleFieldChange('previousClass', e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Previous Qualification (Quran / School)</label>
                  <input
                    className="form-control"
                    value={form.previousQualification}
                    onChange={(e) => handleFieldChange('previousQualification', e.target.value)}
                    placeholder="e.g., Noorani Qaida / 5th Std / 5 Paras"
                  />
                </div>

                <div className="form-group full-width">
                  <label className="form-label">Additional Academic Details</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    value={form.academicDetails}
                    onChange={(e) => handleFieldChange('academicDetails', e.target.value)}
                    placeholder="Any remarks about prior Quranic reading, memorization, or learning needs..."
                  />
                </div>
              </div>
            </section>

            {/* Document Uploads */}
            <section className="card card-gold">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                <h2 style={{ fontSize: '1.5rem', margin: 0, color: 'var(--text-primary)' }}>
                  4. Secure Document Uploads
                </h2>
                <span className="badge badge-success">
                  <ShieldCheck size={14} /> Private Admin-Only Storage (Max 5 MB/file)
                </span>
              </div>

              <div className="form-grid">
                {DOC_FIELDS.map((docDef) => (
                  <div key={docDef.key} className="form-group">
                    <label className="form-label">
                      {docDef.label} {docDef.required && <span className="req">*</span>}
                    </label>
                    <label
                      style={{
                        border: '1px dashed var(--border-gold)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '0.75rem 1rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.75rem',
                        cursor: 'pointer',
                        background: 'var(--bg-subtle)',
                        minWidth: 0,
                        maxWidth: '100%'
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0, flex: 1 }}>
                        <Upload size={16} color="#C9A34E" style={{ flexShrink: 0 }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {files[docDef.key] ? files[docDef.key].name : 'Choose JPG, PNG, WebP or PDF'}
                        </span>
                      </span>
                      <input
                        type="file"
                        accept={docDef.accept}
                        style={{ display: 'none' }}
                        onChange={(e) =>
                          handleFileChange(docDef.key, docDef.allowPdf, e.target.files?.[0])
                        }
                      />
                      {files[docDef.key] && (
                        <CheckCircle2 size={17} color="#07583D" />
                      )}
                    </label>
                    {errors[docDef.key] && <span className="form-error">{errors[docDef.key]}</span>}
                  </div>
                ))}
              </div>

              <div
                style={{
                  marginTop: '1.25rem',
                  padding: '1rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-subtle)',
                  borderLeft: '3px solid var(--gold)'
                }}
              >
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.aadhaarConsentGiven}
                    onChange={(e) => handleFieldChange('aadhaarConsentGiven', e.target.checked)}
                    style={{ marginTop: '3px' }}
                  />
                  <span>
                    <strong>Parent Privacy & Optional Aadhaar Consent:</strong> Aadhaar details are
                    strictly optional and only collected with explicit parent/guardian consent for
                    institutional verification. All uploaded documents are stored privately and never
                    exposed publicly. Read our{' '}
                    <Link to="/privacy" style={{ color: 'var(--emerald)', fontWeight: 600, textDecoration: 'underline' }}>
                      Privacy Policy
                    </Link>{' '}
                    and{' '}
                    <Link to="/terms" style={{ color: 'var(--emerald)', fontWeight: 600, textDecoration: 'underline' }}>
                      Terms & Conditions
                    </Link>
                    .
                  </span>
                </label>
                {errors.aadhaarConsentGiven && (
                  <span className="form-error" style={{ display: 'block', marginTop: '0.35rem' }}>
                    {errors.aadhaarConsentGiven}
                  </span>
                )}
              </div>
            </section>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button type="submit" className="btn btn-gold">
                <Eye size={18} /> Preview Complete Application
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: PREVIEW BEFORE SUBMISSION */}
        {step === 'preview' && (
          <div>
            <div
              className="card card-gold no-print"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1rem',
                marginBottom: '1.5rem'
              }}
            >
              <div>
                <h3 style={{ margin: 0 }}>Review Your Application Before Submitting</h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                  Verify all spellings, parent mobile numbers, and documents. You can edit any detail
                  prior to final submission.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setStep('form')}
                  disabled={submitting}
                >
                  <Edit3 size={16} /> Edit Details
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSubmitFinal}
                  disabled={submitting}
                >
                  <Send size={16} />
                  {submitting ? 'Submitting & Uploading...' : 'Confirm & Submit Application'}
                </button>
              </div>
            </div>

            <div ref={printableRef}>
              <PrintableAdmissionForm application={previewAppObj} />
            </div>
          </div>
        )}

        {/* STEP 3: SUBMITTED WITH UNIQUE ID, PDF DOWNLOAD & PRINT */}
        {step === 'submitted' && submittedApp && (
          <div>
            <div
              className="card card-gold no-print"
              style={{
                textAlign: 'center',
                marginBottom: '1.75rem',
                background: 'linear-gradient(135deg, rgba(7,88,61,0.1), rgba(201,163,78,0.12))'
              }}
            >
              <CheckCircle2 size={46} color="#07583D" style={{ margin: '0 auto 0.65rem' }} />
              <h2 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>
                Admission Application Submitted Successfully!
              </h2>
              <p style={{ color: 'var(--text-secondary)', maxWidth: '620px', margin: '0 auto 1rem' }}>
                Please save your unique Application ID for office verification. Upon approval by the
                Madrasa Administration, a permanent Student ID (e.g., MSMQ-2026-XXXX) will be issued.
              </p>
              <div style={{ marginBottom: '1.25rem' }}>
                <span className="badge badge-gold" style={{ fontSize: '1rem', padding: '0.5rem 1.15rem' }}>
                  <FileText size={16} /> Application ID: {submittedApp.applicationId}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary" onClick={handleDownloadPdf}>
                  <Download size={17} /> Download PDF Form
                </button>
                <button type="button" className="btn btn-navy" onClick={() => window.print()}>
                  <Printer size={17} /> Print Application
                </button>
                <Link to="/" className="btn btn-outline">
                  Return Home
                </Link>
              </div>
            </div>

            <div ref={printableRef}>
              <PrintableAdmissionForm application={submittedApp} />
            </div>
          </div>
        )}
      </main>

      <div className="no-print">
        <Footer />
        <FloatingActions />
      </div>
    </div>
  );
}
