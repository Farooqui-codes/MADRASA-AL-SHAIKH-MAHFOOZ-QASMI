import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import FloatingActions from '../components/common/FloatingActions';
import MadrasaLogo from '../components/common/MadrasaLogo';

const TERMS_SECTIONS = [
  {
    title: '1. Acceptance of Institutional Terms',
    body: 'By accessing or using the official website, Online Admission Portal, Parent Dashboard, or Teacher Portal of Madrasa Al Shaikh Mahfooz Qasmi (Malegaon, Maharashtra, India), you agree to comply with these Terms and Conditions and all applicable institutional policies.'
  },
  {
    title: '2. Online Admission & Verification',
    body: 'Submission of an online admission application generates an Application ID for review purposes only and does not guarantee admission. Final enrollment is subject to document verification, oral or academic evaluation where applicable, and formal approval by the Madrasa Administration, upon which a permanent Student ID (e.g., MSMQ-2026-XXXX) is issued.'
  },
  {
    title: '3. Accuracy of Information & Documents',
    body: 'Parents and guardians certify that all personal, educational, and supporting documents (such as birth certificates, marksheets, or transfer certificates) uploaded through the admission system are authentic and accurate. Misrepresentation may lead to rejection or cancellation of admission.'
  },
  {
    title: '4. Parent, Teacher & Admin Portal Access',
    body: 'Login credentials issued for the Parent Dashboard, Teacher Portal, or Admin Dashboard are strictly personal and confidential. Parents are authorized solely to view records linked to their own child or children. Unauthorized attempts to access, scrape, or alter another student’s data are strictly prohibited.'
  },
  {
    title: '5. Institutional Discipline & Academic Conduct',
    body: 'Enrolled students and parents agree to uphold the Islamic ethos, discipline, attendance requirements, and moral standards (Adab and Akhlaq) established by Madrasa Al Shaikh Mahfooz Qasmi.'
  },
  {
    title: '6. Intellectual Property & Official Emblem',
    body: 'The official circular logo, institutional name, educational videos, report card layouts, and curated curriculum materials published on this platform remain the exclusive property of Madrasa Al Shaikh Mahfooz Qasmi and may not be reproduced, altered, or redistributed without written authorization.'
  },
  {
    title: '7. Updates & Governing Law',
    body: 'The Madrasa Administration reserves the right to update these Terms and Conditions at any time. Any disputes arising from the use of this digital platform shall be governed by the laws of India, with jurisdiction in Malegaon, District Nashik, Maharashtra.'
  }
];

export default function TermsPage() {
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
              <span className="badge badge-gold" style={{ marginBottom: '0.35rem' }}>
                <FileText size={13} /> Official Policy • Effective 2026
              </span>
              <h1 style={{ fontSize: 'clamp(1.65rem, 3.2vw, 2.3rem)', margin: 0 }}>
                Terms & Conditions
              </h1>
              <p style={{ margin: '0.2rem 0 0', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                Madrasa Al Shaikh Mahfooz Qasmi • Malegaon, Maharashtra, India
              </p>
            </div>
          </div>

          <div style={{ display: 'grid', gap: '1.35rem' }}>
            {TERMS_SECTIONS.map((sec) => (
              <section key={sec.title}>
                <h2 style={{ fontSize: '1.25rem', color: 'var(--emerald)', marginBottom: '0.4rem' }}>
                  {sec.title}
                </h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 0 }}>{sec.body}</p>
              </section>
            ))}
          </div>

          <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
            <Link to="/privacy" className="btn btn-outline btn-sm">
              Read Privacy Policy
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
