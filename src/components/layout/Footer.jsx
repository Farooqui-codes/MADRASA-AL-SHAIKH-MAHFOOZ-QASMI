import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Youtube, Facebook, Instagram, Shield, GraduationCap } from 'lucide-react';
import MadrasaLogo from '../common/MadrasaLogo';
import { DEFAULT_SITE_CONTENT } from '../../constants/institutionalData';

export default function Footer({ siteContent = DEFAULT_SITE_CONTENT }) {
  const contact = siteContent?.contact || DEFAULT_SITE_CONTENT.contact;
  const social = siteContent?.social || DEFAULT_SITE_CONTENT.social;

  return (
    <footer
      className="islamic-pattern-dark"
      style={{
        backgroundColor: '#0B2923',
        color: '#DDE5E1',
        borderTop: '2px solid #B69A62',
        paddingTop: '4rem',
        paddingBottom: '1.75rem'
      }}
    >
      <div className="container">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))',
            gap: '2.5rem',
            paddingBottom: '3rem',
            borderBottom: '1px solid rgba(201, 163, 78, 0.25)'
          }}
        >
          {/* Institutional Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '1rem' }}>
              <MadrasaLogo size={68} />
              <div>
                <h3
                  style={{
                    color: '#FFFFFF',
                    fontFamily: 'var(--font-serif)',
                    fontSize: '1.35rem',
                    marginBottom: '0.15rem'
                  }}
                >
                  Madrasa Al Shaikh Mahfooz Qasmi
                </h3>
                <span style={{ color: '#D1B985', fontSize: '0.8rem', fontWeight: 600 }}>
                  Malegaon, Maharashtra, India • Est. 2026
                </span>
              </div>
            </div>
            <p style={{ color: '#CBD5E1', fontSize: '0.9rem', lineHeight: 1.7 }}>
              Building Knowledge, Character and Faith for a Better Future. Dedicated to authentic
              Quranic education, Islamic scholarship, and disciplined moral Tarbiyah.
            </p>
            <div style={{ display: 'flex', gap: '0.65rem', marginTop: '1rem' }}>
              {social.youtube && (
                <a
                  href={social.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  style={socialIconStyle}
                >
                  <Youtube size={17} />
                </a>
              )}
              {social.facebook && (
                <a
                  href={social.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  style={socialIconStyle}
                >
                  <Facebook size={17} />
                </a>
              )}
              {social.instagram && (
                <a
                  href={social.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  style={socialIconStyle}
                >
                  <Instagram size={17} />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 style={{ color: '#C9A34E', fontSize: '1.05rem', marginBottom: '1rem' }}>
              Quick Links
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.55rem' }}>
              <li><Link to="/#hero" style={footerLinkStyle}>Home</Link></li>
              <li><Link to="/#about" style={footerLinkStyle}>About the Madrasa</Link></li>
              <li><Link to="/#programs" style={footerLinkStyle}>Educational Programs</Link></li>
              <li><Link to="/#gallery" style={footerLinkStyle}>Campus Gallery</Link></li>
              <li><Link to="/#announcements" style={footerLinkStyle}>Latest Announcements</Link></li>
              <li><Link to="/#contact" style={footerLinkStyle}>Contact Us</Link></li>
            </ul>
          </div>

          {/* Portals & Admissions */}
          <div>
            <h4 style={{ color: '#C9A34E', fontSize: '1.05rem', marginBottom: '1rem' }}>
              Admissions & Portals
            </h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.6rem' }}>
              <li>
                <Link to="/admission" style={footerLinkStyle}>
                  Online Admission Form
                </Link>
              </li>
              <li>
                <Link to="/parent/login" style={footerLinkStyle}>
                  Parent Dashboard Login
                </Link>
              </li>
              <li>
                <Link to="/teacher/login" style={{ ...footerLinkStyle, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <GraduationCap size={14} color="#C9A34E" /> Teacher Portal
                </Link>
              </li>
              <li>
                <Link to="/admin/login" style={{ ...footerLinkStyle, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Shield size={14} color="#C9A34E" /> Administration Login
                </Link>
              </li>
              <li>
                <Link to="/terms" style={footerLinkStyle}>
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" style={footerLinkStyle}>
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 style={{ color: '#C9A34E', fontSize: '1.05rem', marginBottom: '1rem' }}>
              Contact Information
            </h4>
            <div style={{ display: 'grid', gap: '0.75rem', fontSize: '0.9rem', color: '#CBD5E1' }}>
              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                <MapPin size={17} color="#C9A34E" style={{ flexShrink: 0, marginTop: '3px' }} />
                <span>
                  {contact.addressLine1}
                  <br />
                  {contact.addressLine2}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                <Phone size={16} color="#C9A34E" style={{ flexShrink: 0 }} />
                <span>{contact.phone}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
                <Mail size={16} color="#C9A34E" style={{ flexShrink: 0 }} />
                <span>{contact.email}</span>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            paddingTop: '1.4rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            fontSize: '0.84rem',
            color: '#94A3B8'
          }}
        >
          <span>
            © 2026 Madrasa Al Shaikh Mahfooz Qasmi, Malegaon. All Rights Reserved.
          </span>
          <span className="arabic-text" style={{ color: '#C9A34E', fontSize: '1.05rem' }}>
            مَدْرَسَةُ الشَّيْخ مَحْفُوْظ الْقَاسِمِي — ماليغاؤ، الهند
          </span>
        </div>
      </div>
    </footer>
  );
}

const footerLinkStyle = {
  color: '#CBD5E1',
  fontSize: '0.9rem',
  transition: 'color 0.2s ease'
};

const socialIconStyle = {
  width: '36px',
  height: '36px',
  borderRadius: '50%',
  border: '1px solid rgba(201, 163, 78, 0.45)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#E2C77E',
  background: 'rgba(255,255,255,0.05)'
};
