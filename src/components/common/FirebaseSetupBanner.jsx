import React from 'react';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import { isFirebaseConfigured } from '../../firebase/config';

export default function FirebaseSetupBanner() {
  if (isFirebaseConfigured) return null;

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #101F43, #07583D)',
        color: '#FFFFFF',
        padding: '0.65rem 1.25rem',
        fontSize: '0.84rem',
        borderBottom: '2px solid #C9A34E',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.65rem',
        flexWrap: 'wrap',
        textAlign: 'center'
      }}
    >
      <AlertTriangle size={16} color="#C9A34E" />
      <span>
        <strong>Firebase Backend Setup Pending:</strong> Configure your <code>.env</code> Firebase
        credentials (see <code>SETUP_GUIDE.md</code>) to enable live database reads, admissions,
        storage uploads, and authentication.
      </span>
      <a
        href="https://console.firebase.google.com/"
        target="_blank"
        rel="noreferrer"
        style={{
          color: '#E2C77E',
          fontWeight: 700,
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          textDecoration: 'underline'
        }}
      >
        Firebase Console <ExternalLink size={13} />
      </a>
    </div>
  );
}
