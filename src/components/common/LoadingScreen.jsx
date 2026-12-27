import React from 'react';
import { motion } from 'framer-motion';
import MadrasaLogo from './MadrasaLogo';

export function LoadingScreen({ message = 'Loading Madrasa Platform...' }) {
  return (
    <div
      className="islamic-pattern-dark"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1.35rem',
        backgroundColor: '#081228',
        color: '#F8F6EF',
        padding: '2rem',
        textAlign: 'center'
      }}
    >
      {/* Steady Circular Logo Centered Inside Smooth Rotating Gold & Emerald Ring */}
      <div
        style={{
          position: 'relative',
          width: '132px',
          height: '132px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {/* Outer Rotating Gold Arc */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '3px solid rgba(201, 163, 78, 0.18)',
            borderTopColor: '#E5CA84',
            borderRightColor: '#C9A34E',
            boxShadow: '0 0 24px rgba(201, 163, 78, 0.22)'
          }}
        />

        {/* Inner Counter-Rotating Emerald Accent Ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute',
            inset: '8px',
            borderRadius: '50%',
            border: '2px solid rgba(7, 88, 61, 0.25)',
            borderBottomColor: '#0E7A56'
          }}
        />

        {/* Exact Original Transparent Madrasa Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          style={{ position: 'relative', zIndex: 2 }}
        >
          <MadrasaLogo size={96} />
        </motion.div>
      </div>

      <div>
        <div
          className="arabic-text"
          style={{ color: '#E5CA84', fontSize: '1.2rem', marginBottom: '0.2rem' }}
        >
          مَدْرَسَةُ الشَّيْخ مَحْفُوْظ الْقَاسِمِي
        </div>
        <h3
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(1.35rem, 3vw, 1.7rem)',
            color: '#FFFFFF',
            marginBottom: '0.35rem'
          }}
        >
          Madrasa Al Shaikh Mahfooz Qasmi
        </h3>
        <p style={{ color: '#CBD5E1', fontSize: '0.88rem', margin: '0 0 0.9rem' }}>{message}</p>

        {/* Smooth Gold Shimmer Bar */}
        <div
          style={{
            width: '180px',
            height: '3px',
            margin: '0 auto',
            borderRadius: '999px',
            background: 'rgba(255,255,255,0.12)',
            overflow: 'hidden'
          }}
        >
          <motion.div
            animate={{ x: ['-100%', '180%'] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              width: '55%',
              height: '100%',
              borderRadius: '999px',
              background: 'linear-gradient(90deg, transparent, #E5CA84, #C9A34E, transparent)'
            }}
          />
        </div>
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
