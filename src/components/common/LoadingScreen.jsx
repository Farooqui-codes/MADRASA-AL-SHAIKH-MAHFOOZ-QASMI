import React from 'react';
import { motion } from 'framer-motion';
import MadrasaLogo from './MadrasaLogo';

export function LoadingScreen({ message = 'Loading Madrasa Platform...' }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1.25rem',
        background: 'var(--bg-page)',
        padding: '2rem'
      }}
    >
      <motion.div
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          padding: '8px',
          borderRadius: '50%',
          border: '2px solid var(--gold)',
          boxShadow: '0 10px 32px rgba(201, 163, 78, 0.25)'
        }}
      >
        <MadrasaLogo size={88} />
      </motion.div>
      <div style={{ textAlign: 'center' }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', marginBottom: '0.3rem' }}>
          Madrasa Al Shaikh Mahfooz Qasmi
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>{message}</p>
      </div>
    </div>
  );
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="card">
      <div className="skeleton" style={{ height: '20px', width: '55%', marginBottom: '0.9rem' }} />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className="skeleton"
          style={{
            height: '14px',
            width: idx === lines - 1 ? '70%' : '100%',
            marginBottom: '0.6rem'
          }}
        />
      ))}
    </div>
  );
}
