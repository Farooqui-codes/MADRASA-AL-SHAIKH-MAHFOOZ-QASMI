import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon, LogIn, FilePlus2, Shield } from 'lucide-react';
import MadrasaLogo from '../common/MadrasaLogo';
import { useTheme } from '../../contexts/ThemeContext';
import './Navbar.css';

const NAV_LINKS = [
  { label: 'Home', hash: '#hero' },
  { label: 'About Us', hash: '#about' },
  { label: 'Education', hash: '#programs' },
  { label: 'Admissions', hash: '#admissions-info' },
  { label: 'Gallery', hash: '#gallery' },
  { label: 'Contact Us', hash: '#contact' }
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (hash) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate('/' + hash);
      setTimeout(() => {
        const el = document.querySelector(hash);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      const el = document.querySelector(hash);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className={`site-navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand" onClick={() => handleNavClick('#hero')}>
          <MadrasaLogo size={50} />
          <div className="brand-text">
            <span className="brand-title">Madrasa Al Shaikh Mahfooz Qasmi</span>
            <span className="brand-sub">Malegaon, Maharashtra • Est. 2026</span>
          </div>
        </Link>

        <nav className="navbar-links" aria-label="Main Navigation">
          {NAV_LINKS.map((item) => (
            <button
              key={item.label}
              type="button"
              className="nav-link-btn"
              onClick={() => handleNavClick(item.hash)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="navbar-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>

          <Link to="/parent/login" className="btn btn-outline btn-sm nav-login-btn">
            <LogIn size={15} />
            Parent Login
          </Link>

          <Link to="/admission" className="btn btn-gold btn-sm">
            <FilePlus2 size={15} />
            Apply for Admission
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mobile-drawer">
          <div className="container mobile-drawer-inner">
            {NAV_LINKS.map((item) => (
              <button
                key={item.label}
                type="button"
                className="mobile-nav-link"
                onClick={() => handleNavClick(item.hash)}
              >
                {item.label}
              </button>
            ))}
            <div className="mobile-drawer-ctas">
              <Link
                to="/admission"
                className="btn btn-gold"
                onClick={() => setMobileOpen(false)}
              >
                <FilePlus2 size={16} /> Apply for Admission
              </Link>
              <Link
                to="/parent/login"
                className="btn btn-primary"
                onClick={() => setMobileOpen(false)}
              >
                <LogIn size={16} /> Parent Portal Login
              </Link>
              <Link
                to="/admin/login"
                className="btn btn-outline"
                onClick={() => setMobileOpen(false)}
              >
                <Shield size={16} /> Admin Login
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
