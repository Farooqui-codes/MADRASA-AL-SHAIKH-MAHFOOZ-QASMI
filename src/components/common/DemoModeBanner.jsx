import React from 'react';
import { FlaskConical, LogOut, RotateCcw, Users } from 'lucide-react';
import { useDemo } from '../../contexts/DemoContext';

export default function DemoModeBanner({ showParentSwitcher = false }) {
  const {
    demoActive,
    demoRole,
    demoStore,
    demoParentUid,
    switchDemoParent,
    exitDemoMode,
    resetDemoData
  } = useDemo();

  if (!demoActive) return null;

  return (
    <div
      className="no-print"
      style={{
        background: 'linear-gradient(90deg, #07583D 0%, #101F43 100%)',
        color: '#FFFFFF',
        padding: '0.6rem 1.25rem',
        borderBottom: '2px solid #C9A34E',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
        fontSize: '0.84rem',
        zIndex: 1300
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
        <span
          style={{
            background: '#C9A34E',
            color: '#09142E',
            padding: '0.18rem 0.65rem',
            borderRadius: '999px',
            fontWeight: 800,
            fontSize: '0.74rem',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px'
          }}
        >
          <FlaskConical size={13} /> DEMO DATA MODE
        </span>
        <span>
          Viewing isolated <strong>{demoRole === 'admin' ? 'Admin' : 'Parent'}</strong>{' '}
          demonstration records. Real Firebase production data is untouched.
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
        {showParentSwitcher && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <Users size={14} color="#E5CA84" />
            <select
              value={demoParentUid}
              onChange={(e) => switchDemoParent(e.target.value)}
              style={{
                background: 'rgba(255,255,255,0.12)',
                color: '#FFFFFF',
                border: '1px solid rgba(201,163,78,0.6)',
                borderRadius: '6px',
                padding: '0.28rem 0.6rem',
                fontSize: '0.8rem',
                fontWeight: 600
              }}
              aria-label="Switch Demo Parent Account"
            >
              {demoStore.parents.map((p) => (
                <option key={p.uid} value={p.uid} style={{ color: '#101F43' }}>
                  {p.name} ({p.linkedStudentIds.length} child{p.linkedStudentIds.length > 1 ? 'ren' : ''})
                </option>
              ))}
            </select>
          </div>
        )}

        <button
          type="button"
          onClick={resetDemoData}
          style={bannerBtnStyle}
          title="Reset sample demo records"
        >
          <RotateCcw size={13} /> Reset Demo
        </button>

        <button type="button" onClick={exitDemoMode} style={bannerExitStyle}>
          <LogOut size={13} /> Exit Demo Mode
        </button>
      </div>
    </div>
  );
}

const bannerBtnStyle = {
  background: 'rgba(255,255,255,0.1)',
  color: '#F8F6EF',
  border: '1px solid rgba(201,163,78,0.45)',
  borderRadius: '6px',
  padding: '0.3rem 0.65rem',
  fontSize: '0.78rem',
  fontWeight: 600,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px'
};

const bannerExitStyle = {
  background: '#C9A34E',
  color: '#09142E',
  border: 'none',
  borderRadius: '6px',
  padding: '0.32rem 0.75rem',
  fontSize: '0.78rem',
  fontWeight: 700,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px'
};
