import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sun, Moon, LogIn, FilePlus2, Shield } from 'lucide-react';
import MadrasaLogo from '../common/MadrasaLogo';
import { useTheme } from '../../contexts/ThemeContext';
import './Navbar.css';

const NAV_LINKS = [
  { label: 'Home', hash: '#hero', id: 'hero' },
  { label: 'About Us', hash: '#about', id: 'about' },
  { label: 'Education', hash: '#programs', id: 'programs' },
  { label: 'Admissions', hash: '#admissions-info', id: 'admissions-info' },
  { label: 'Gallery', hash: '#gallery', id: 'gallery' },
  { label: 'Contact Us', hash: '#contact', id: 'contact' }
];

export default function Navbar({ transparentOverHero = false }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState('hero');
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const isHeroTransparent = transparentOverHero && location.pathname === '/' && !scrolled;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
      if (location.pathname === '/') {
        const scrollPos = window.scrollY + 140;
        for (let i = NAV_LINKS.length - 1; i >= 0; i--) {
          const el = document.getElementById(NAV_LINKS[i].id);
          if (el && el.offsetTop <= scrollPos) {
            setActiveId(NAV_LINKS[i].id);
            break;
          }
        }
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [location.pathname]);

  const handleNavClick = (item) => {
    setMobileOpen(false);
    setActiveId(item.id);
    if (location.pathname !== '/') {
      navigate('/' + item.hash);
      setTimeout(() => {
        const el = document.querySelector(item.hash);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 180);
    } else {
      const el = document.querySelector(item.hash);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={`site-navbar ${isHeroTransparent ? 'hero-transparent' : 'solid-nav'} ${
        scrolled ? 'scrolled' : ''
      }`}
    >
      <div className="container navbar-inner">
        <Link
          to="/"
          className="navbar-brand"
          onClick={() => handleNavClick(NAV_LINKS[0])}
        >
          <MadrasaLogo size={52} />
          <div className="brand-text">
            <span className="brand-title">Madrasa Al Shaikh Mahfooz Qasmi</span>
            <span className="brand-sub">Malegaon, Maharashtra • Est. 2026</span>
          </div>
        </Link>

        <nav className="navbar-links" aria-label="Main Navigation">
          {NAV_LINKS.map((item) => {
            const isActive = location.pathname === '/' && activeId === item.id;
            return (
              <button
                key={item.label}
                type="button"
                className={`nav-link-btn ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item)}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="navbar-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            aria-pressed={theme === 'dark'}
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
          >
            {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}
          </button>

          <Link to="/parent/login" className="btn btn-outline btn-sm nav-login-btn">
            <LogIn size={15} />
            Parent Login
          </Link>

          <Link
            to="/admission"
            className={`btn btn-gold btn-sm ${
              location.pathname === '/admission' ? 'active-route-cta' : ''
            }`}
          >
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

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="container mobile-drawer-inner">
              {NAV_LINKS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className={`mobile-nav-link ${
                    location.pathname === '/' && activeId === item.id ? 'active' : ''
                  }`}
                  onClick={() => handleNavClick(item)}
                >
                  {item.label}
                </button>
              ))}
              <div className="mobile-drawer-ctas">
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ color: '#F8F6EF', borderColor: 'rgba(201, 163, 78, 0.55)' }}
                  onClick={() => toggleTheme()}
                >
                  {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
                  {theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                </button>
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
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
