import React from 'react';
import logoImg from '../../assets/madrasa-logo.png';

/**
 * Displays the EXACT original Madrasa Al Shaikh Mahfooz Qasmi circular emblem
 * with a clean transparent background and preserved original proportions.
 */
export default function MadrasaLogo({ size = 56, className = '', style = {} }) {
  return (
    <img
      src={logoImg}
      alt="Madrasa Al Shaikh Mahfooz Qasmi Official Logo"
      className={`madrasa-logo-img ${className}`}
      style={{
        width: typeof size === 'number' ? `${size}px` : size,
        height: typeof size === 'number' ? `${size}px` : size,
        aspectRatio: '1 / 1',
        objectFit: 'contain',
        background: 'transparent',
        ...style
      }}
    />
  );
}
