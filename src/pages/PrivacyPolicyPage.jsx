import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import FloatingActions from '../components/common/FloatingActions';
import MadrasaLogo from '../components/common/MadrasaLogo';

const PRIVACY_SECTIONS = [
  {
    title: '1. Commitment to Student & Family Privacy',
    body: 'Madrasa Al Shaikh Mahfooz Qasmi respects the privacy and dignity of every student, parent, guardian, and teacher. Personal and academic records collected on this platform are used strictly for institutional administration, education, and parent communication.'
  },
  {
    title: '2. Information We Collect',
    body: 'Through the Online Admission Form and student portals, we collect student personal details (name, date of birth, gender, photograph, address), parent/guardian contact details, prior educational background, attendance logs, academic/Hifz progress records, and examination results.'
  },
  {
    title: '3. Optional Aadhaar & Identification Protection',
    body: 'Providing Aadhaar details or uploading an Aadhaar document is strictly optional and collected only where lawfully required and with explicit parent/guardian consent. Parents may use alternative identification such as a Birth Certificate or School ID. Sensitive documents are stored in private, Admin-only Firebase Storage and are NEVER displayed on public pages.'
  },
  {
    title: '4. Role-Based Access & Data Security',
    body: 'All data is protected by Firebase Authentication and strict Firestore Security Rules. Parents can access only records linked to their own authenticated account and Student IDs; teachers access only assigned classes; and only authorized Madrasa Administrators manage institutional records.'
  },
  {
    title: '5. Private Learning Videos & Authorized Documents',
    body: 'Student-specific Hifz or recitation progress videos and authorized certificates (such as Bonafide Certificates or Report Cards) are restricted exclusively to authorized parents and Madrasa staff, never exposed publicly.'
  },
  {
    title: '6. WhatsApp & Institutional Communications',
    body: 'Official notices, attendance updates, or circulars sent via WhatsApp respect parental opt-in and opt-out preferences. Parents may request to opt out of broadcast notifications at any time through the Madrasa office.'
  },
  {
    title: '7. Data Retention & Contact for Privacy Requests',
    body: 'Student records—including historical records for Farigh (graduated) scholars—are preserved securely to issue transcripts or verifications when requested. For data corrections or privacy inquiries, please contact the Madrasa Administration office in Malegaon via our Contact page.'
  }
];

export default function PrivacyPolicyPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      <main className="container section-pad" style={{ flex: 1, paddingTop: '2.5rem' }}>
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.88rem',
            fontWeight: 600,
            color: 'var(--text-secondary)',
            marginBottom: '1.25rem'
          }}
        >
          <ArrowLeft size={16} /> Return to Homepage
        </Link>

        <div className="card card-gold" style={{ maxWidth: '900px', margin: '0 auto', padding: 'clamp(1.35rem, 4vw, 2.5rem)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap', paddingBottom: '1.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-gold)' }}>
            <MadrasaLogo size={72} />
            <div style={{ minWidth: 0 }}>
              <span className="badge badge-success" style={{ marginBottom: '0.35rem' }}>
                <ShieldCheck size={13} /> Data Protection • Effective 2026
              </span>
              <h1 style={{ fontSize: 'clamp(1.65rem, 3.2vw, 2.3rem)', margin: 0 }}>
                Privacy Policy
              </h1>
              <p style={{ margin: '0.2rem 0 0', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                Madrasa Al Shaikh Mahfooz Qasmi • Malegaon, Maharashtra, India
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '1.35rem' }}>
            {PRIVACY_SECTIONS.map((sec) => (
              <section key={sec.title}>
                <h2 style={{ fontSize: '1.25rem', color: 'var(--emerald)', marginBottom: '0.4rem' }}>
                  {sec.title}
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 0 }}>{sec.body}</p>
              </section>
            ))}
          </div>

          <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
            <Link to="/terms" className="btn btn-outline btn-sm">
              Read Terms & Conditions
            </Link>
            <Link to="/admission" className="btn btn-primary btn-sm">
              Proceed to Admission Portal
            </Link>
          </div>
        </div>
      </main>

      <Footer />
      <FloatingActions />
    </div>
  );
}
