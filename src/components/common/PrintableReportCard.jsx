import React from 'react';
import MadrasaLogo from './MadrasaLogo';
import { formatDate } from '../../utils/formatters';

/**
 * Printable & PDF-ready Official Academic Report Card with original Madrasa logo.
 */
export default function PrintableReportCard({ result, student }) {
  if (!result) return null;

  return (
    <div
      id="printable-report-card"
      className="print-only-full"
      style={{
        background: '#FFFFFF',
        color: '#101F43',
        padding: '2rem',
        border: '3px double #C9A34E',
        borderRadius: '12px',
        maxWidth: '820px',
        margin: '0 auto'
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '2px solid #07583D',
          paddingBottom: '1rem',
          marginBottom: '1.25rem',
          gap: '1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <MadrasaLogo size={78} />
          <div>
            <div className="arabic-text" style={{ color: '#07583D', fontWeight: 700, fontSize: '1.05rem' }}>
              مَدْرَسَةُ الشَّيْخ مَحْفُوْظ الْقَاسِمِي
            </div>
            <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#101F43' }}>
              MADRASA AL SHAIKH MAHFOOZ QASMI
            </h2>
            <p style={{ margin: 0, fontSize: '0.84rem', color: '#43506C' }}>
              Malegaon, Maharashtra, India • Official Examination Report Card
            </p>
          </div>
        </div>
        <div style={{ textAlign: 'right', fontSize: '0.85rem' }}>
          <div style={{ fontWeight: 700, color: '#07583D' }}>{result.examTitle}</div>
          <div>Date: {formatDate(result.publishedAt || new Date())}</div>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '0.6rem 1.25rem',
          background: '#F8F6EF',
          padding: '0.9rem 1rem',
          borderRadius: '8px',
          border: '1px solid rgba(201, 163, 78, 0.45)',
          marginBottom: '1.25rem',
          fontSize: '0.88rem'
        }}
      >
        <div><strong>Student Name:</strong> {result.studentName || student?.studentName}</div>
        <div><strong>Student ID:</strong> {result.studentId}</div>
        <div><strong>Program / Class:</strong> {result.program || student?.program}</div>
        <div><strong>Father's Name:</strong> {student?.fatherName || '—'}</div>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
        <thead>
          <tr style={{ background: '#101F43', color: '#FFFFFF' }}>
            <th style={thStyle}>Subject</th>
            <th style={thStyle}>Max Marks</th>
            <th style={thStyle}>Marks Obtained</th>
            <th style={thStyle}>Percentage</th>
          </tr>
        </thead>
        <tbody>
          {(result.marks || []).map((m, idx) => {
            const pct = m.maxMarks ? ((m.obtained / m.maxMarks) * 100).toFixed(1) : '0.0';
            return (
              <tr key={idx} style={{ background: idx % 2 ? '#F8F6EF' : '#FFFFFF' }}>
                <td style={tdStyle}>{m.subject}</td>
                <td style={tdStyle}>{m.maxMarks}</td>
                <td style={tdStyle}>{m.obtained}</td>
                <td style={tdStyle}>{pct}%</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '0.75rem',
          background: '#07583D',
          color: '#FFFFFF',
          padding: '0.85rem 1rem',
          borderRadius: '8px',
          marginBottom: '1.25rem',
          fontSize: '0.9rem'
        }}
      >
        <div><strong>Total:</strong> {result.totalObtained} / {result.totalMax}</div>
        <div><strong>Percentage:</strong> {result.percentage}%</div>
        <div><strong>Grade:</strong> {result.grade}</div>
        <div><strong>Status:</strong> {Number(result.percentage) >= 45 ? 'Passed' : 'Needs Effort'}</div>
      </div>

      {result.remarks && (
        <div style={{ marginBottom: '2rem', fontSize: '0.88rem' }}>
          <strong>Teacher / Principal Remarks:</strong> {result.remarks}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1.5rem', fontSize: '0.84rem' }}>
        <div style={{ borderTop: '1px solid #101F43', paddingTop: '0.35rem', width: '190px', textAlign: 'center' }}>
          Class Teacher Signature
        </div>
        <div style={{ borderTop: '1px solid #101F43', paddingTop: '0.35rem', width: '190px', textAlign: 'center' }}>
          Principal / Nazim-e-Talimat
        </div>
      </div>
    </div>
  );
}

const thStyle = { padding: '0.65rem 0.85rem', textAlign: 'left', border: '1px solid #101F43' };
const tdStyle = { padding: '0.6rem 0.85rem', border: '1px solid #E2E8F0' };
