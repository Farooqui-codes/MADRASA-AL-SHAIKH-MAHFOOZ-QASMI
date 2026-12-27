import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'Records added to the database will appear here automatically.',
  action = null
}) {
  return (
    <div
      className="card"
      style={{
        textAlign: 'center',
        padding: '3rem 1.5rem',
        borderStyle: 'dashed',
        borderColor: 'var(--border-gold)'
      }}
    >
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'rgba(201, 163, 78, 0.14)',
          color: 'var(--gold-dark)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '1rem'
        }}
      >
        <Icon size={26} />
      </div>
      <h4 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>{title}</h4>
      <p style={{ color: 'var(--text-muted)', maxWidth: '460px', margin: '0 auto 1.2rem' }}>
        {description}
      </p>
      {action}
    </div>
  );
}
