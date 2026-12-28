import React from 'react';
import { motion } from 'framer-motion';
import MadrasaLogo from './MadrasaLogo';

export function LoadingScreen({
  message = 'Preparing Your Educational Portal...',
  durationSeconds = 3
}) {
  return (
    <motion.div
      className="islamic-pattern-dark"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeOut' } }}
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1.35rem',
        backgroundColor: '#0B2923',
        color: '#F7F5EF',
        padding: '2rem',
        textAlign: 'center',
        position: 'fixed',
        inset: 0,
        zIndex: 9500
      }}
    >
      {/* Steady Circular Logo Centered Inside Smooth Rotating Gold & Emerald Rings */}
      <div
        style={{
          position: 'relative',
          width: '138px',
          height: '138px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '2.5px solid rgba(182, 154, 98, 0.2)',
            borderTopColor: '#D1B985',
            borderRightColor: '#B69A62',
            boxShadow: '0 0 22px rgba(182, 154, 98, 0.18)'
          }}
        />

        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute',
            inset: '9px',
            borderRadius: '50%',
            border: '2px solid rgba(7, 88, 61, 0.28)',
            borderBottomColor: '#0E7A56'
          }}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55 }}
          style={{ position: 'relative', zIndex: 2 }}
        >
          <MadrasaLogo size={98} />
        </motion.div>
      </div>

      <div>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="arabic-text"
          style={{ color: '#E5CA84', fontSize: '1.25rem', marginBottom: '0.2rem' }}
        >
          مَدْرَسَةُ الشَّيْخ مَحْفُوْظ الْقَاسِمِي
        </motion.div>

        <motion.h3
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25 }}
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 'clamp(1.35rem, 3vw, 1.75rem)',
            color: '#FFFFFF',
            marginBottom: '0.3rem'
          }}
        >
          Madrasa Al Shaikh Mahfooz Qasmi
        </motion.h3>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          style={{ color: '#CBD5E1', fontSize: '0.88rem', margin: '0 0 1rem' }}
        >
          {message}
        </motion.p>

        {/* Smooth 3-Second Progress Fill Bar */}
        <div
          style={{
            width: '210px',
            height: '4px',
            margin: '0 auto',
            borderRadius: '999px',
            background: 'rgba(255,255,255,0.14)',
            overflow: 'hidden'
          }}
        >
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: durationSeconds, ease: [0.22, 1, 0.36, 1] }}
            style={{
              height: '100%',
              borderRadius: '999px',
              background: 'linear-gradient(90deg, #0E7A56, #C9A34E, #E5CA84)'
            }}
          />
        </div>
      </div>
    </motion.div>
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
