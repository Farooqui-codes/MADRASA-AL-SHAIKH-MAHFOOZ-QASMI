import React from 'react';
import MadrasaLogo from './MadrasaLogo';
import { formatDate } from '../../utils/formatters';

/**
 * Printable & PDF-ready Official Admission Form with original Madrasa logo.
 */
export default function PrintableAdmissionForm({ application }) {
  if (!application) return null;

  return (
    <div
      id="printable-admission-sheet"
      className="print-only-full"
      style={{
        background: '#FFFFFF',
        color: '#101F43',
        padding: '2rem',
        border: '2px solid #C9A34E',
        borderRadius: '12px',
        maxWidth: '860px',
        margin: '0 auto',
        fontFamily: 'var(--font-sans)'
      }}
    >
      {/* Official Header with Original Madrasa Logo */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          borderBottom: '2px solid #101F43',
          paddingBottom: '1rem',
          marginBottom: '1.25rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <MadrasaLogo size={80} />
          <div>
            <div
              className="arabic-text"
              style={{ color: '#07583D', fontSize: '1.1rem', fontWeight: 700 }}
            >
              مَدْرَسَةُ الشَّيْخ مَحْفُوْظ الْقَاسِمِي
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.55rem',
                color: '#101F43',
                margin: 0
              }}
            >
              MADRASA AL SHAIKH MAHFOOZ QASMI
            </h2>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#43506C' }}>
              Malegaon, Maharashtra, India • Official Admission Application Form (2026)
            </p>
          </div>
        </div>

        <div style={{ textAlign: 'right' }}>
          {application.studentPhotoUrl ? (
            <img
              src={application.studentPhotoUrl}
              alt="Applicant"
              style={{
                width: '86px',
                height: '104px',
                objectFit: 'cover',
                border: '1px solid #C9A34E',
                borderRadius: '6px'
              }}
            />
          ) : (
            <div
              style={{
                width: '86px',
                height: '104px',
                border: '1px dashed #6C778F',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.72rem',
                color: '#6C778F'
              }}
            >
              Student Photo
            </div>
          )}
        </div>
      </div>

      {/* Application Summary Bar */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '0.75rem',
          background: '#F8F6EF',
          border: '1px solid rgba(201, 163, 78, 0.5)',
          borderRadius: '8px',
          padding: '0.8rem 1rem',
          marginBottom: '1.3rem',
          fontSize: '0.86rem'
        }}
      >
        <div>
          <strong>Application ID:</strong>{' '}
          <span style={{ color: '#07583D', fontWeight: 700 }}>{application.applicationId}</span>
        </div>
        <div>
          <strong>Program Applied:</strong> {application.applyingFor}
        </div>
        <div>
          <strong>Submitted:</strong>{' '}
          {formatDate(application.submittedAt || application.submittedAtLocal || new Date())}
        </div>
      </div>

      {/* Section 1: Personal */}
      <SectionBlock title="1. Personal Information">
        <Field label="Student Full Name" value={application.studentName} />
        <Field label="Date of Birth" value={application.dob} />
        <Field label="Gender" value={application.gender} />
        <Field label="Blood Group" value={application.bloodGroup || 'Not Specified'} />
        <Field label="ID Proof Type" value={application.idProofType || 'Standard ID'} />
        <Field
          label="Aadhaar Reference"
          value={application.aadhaarMasked || 'Not Provided (Optional)'}
        />
        <Field
          label="Residential Address"
          value={`${application.address}, ${application.city}, ${application.state} - ${application.pinCode}`}
          full
        />
      </SectionBlock>

      {/* Section 2: Parent / Guardian */}
      <SectionBlock title="2. Parent / Guardian Information">
        <Field label="Father's Name" value={application.fatherName} />
        <Field label="Mother's Name" value={application.motherName} />
        <Field label="Guardian Name" value={application.guardianName || 'N/A'} />
        <Field label="Primary Mobile" value={application.mobile} />
        <Field label="Alternate Mobile" value={application.alternateMobile || 'N/A'} />
        <Field label="Email Address" value={application.email || 'N/A'} />
        <Field label="Parent Occupation" value={application.occupation || 'N/A'} />
      </SectionBlock>

      {/* Section 3: Educational */}
      <SectionBlock title="3. Educational Background">
        <Field label="Applying For Program" value={application.applyingFor} />
        <Field label="Previous School / Madrasa" value={application.previousSchool || 'N/A'} />
        <Field label="Previous Class" value={application.previousClass || 'N/A'} />
        <Field label="Previous Qualification" value={application.previousQualification || 'N/A'} />
        <Field
          label="Additional Academic Details"
          value={application.academicDetails || 'None'}
          full
        />
      </SectionBlock>

      {/* Section 4: Uploaded Documents */}
      <SectionBlock title="4. Submitted Supporting Documents">
        <Field
          label="Attached Documents"
          value={
            Object.keys(application.documents || {}).length > 0
              ? Object.entries(application.documents)
                  .map(([k, v]) => `${k} (${v.name})`)
                  .join(', ')
              : 'No digital files attached'
          }
          full
        />
      </SectionBlock>

      {/* Declaration & Signatures */}
      <div
        style={{
          marginTop: '1.5rem',
          paddingTop: '1rem',
          borderTop: '1px dashed #CBD5E1',
          fontSize: '0.82rem',
          color: '#43506C'
        }}
      >
        <p style={{ marginBottom: '2.2rem' }}>
          <strong>Parent / Guardian Declaration:</strong> I hereby certify that all details and
          documents submitted in this admission application for Madrasa Al Shaikh Mahfooz Qasmi are
          accurate and true to the best of my knowledge, and I agree to abide by the rules,
          discipline, and academic guidelines of the institution.
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '0.5rem' }}>
          <div style={{ borderTop: '1px solid #101F43', paddingTop: '0.35rem', width: '210px', textAlign: 'center' }}>
            Parent / Guardian Signature
          </div>
          <div style={{ borderTop: '1px solid #101F43', paddingTop: '0.35rem', width: '210px', textAlign: 'center' }}>
            Authorized Madrasa Seal & Signature
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionBlock({ title, children }) {
  return (
    <div style={{ marginBottom: '1.15rem' }}>
      <h4
        style={{
          background: '#101F43',
          color: '#FFFFFF',
          padding: '0.4rem 0.75rem',
          fontSize: '0.9rem',
          borderRadius: '4px',
          marginBottom: '0.65rem',
          fontFamily: 'var(--font-sans)'
        }}
      >
        {title}
      </h4>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: '0.55rem 1.25rem',
          fontSize: '0.86rem'
        }}
      >
        {children}
      </div>
    </div>
  );
}

function Field({ label, value, full = false }) {
  return (
    <div style={{ gridColumn: full ? '1 / -1' : 'auto', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.3rem' }}>
      <span style={{ color: '#6C778F', fontWeight: 600 }}>{label}: </span>
      <span style={{ color: '#101F43', fontWeight: 500 }}>{value || '—'}</span>
    </div>
  );
}
