import React from 'react';
import logoImg from '../../assets/madrasa-logo.jpg';

/**
 * Displays the EXACT original Madrasa Al Shaikh Mahfooz Qasmi logo.
 * Never alters, recolors, crops, or distorts proportions.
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
        ...style
      }}
    />
  );
}
