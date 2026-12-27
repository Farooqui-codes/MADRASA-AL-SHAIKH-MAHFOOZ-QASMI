import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Menu,
  X,
  LogOut,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import MadrasaLogo from '../common/MadrasaLogo';
import DemoModeBanner from '../common/DemoModeBanner';
import { useAuth } from '../../contexts/AuthContext';
import { useDemo } from '../../contexts/DemoContext';
import { useTheme } from '../../contexts/ThemeContext';
import './DashboardShell.css';

export default function DashboardShell({
  portalTitle,
  navItems = [],
  activeTab,
  onTabChange,
  searchQuery = '',
  onSearchChange = null,
  notifications = [],
  headerExtra = null,
  children
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { profile, logout } = useAuth();
  const { demoActive, demoRole, currentDemoParent, exitDemoMode } = useDemo();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const currentNav = navItems.find((n) => n.id === activeTab);

  const displayName = demoActive
    ? demoRole === 'admin'
      ? 'Admin (Demo)'
      : currentDemoParent?.name || 'Parent (Demo)'
    : profile?.name || 'Authorized User';

  const displayRole = demoActive ? `${demoRole} • demo` : profile?.role || 'user';

  const handleLogout = async () => {
    if (demoActive) {
      exitDemoMode();
      navigate('/');
      return;
    }
    await logout();
    navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <DemoModeBanner showParentSwitcher={demoActive && demoRole === 'parent'} />

      <div className="dash-shell" style={{ flex: 1 }}>
        {sidebarOpen && (
          <div className="dash-mobile-overlay" onClick={() => setSidebarOpen(false)} />
        )}

        <aside className={`dash-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="dash-sidebar-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <MadrasaLogo size={48} />
              <div style={{ minWidth: 0 }}>
                <div className="dash-brand-name">Madrasa Al Shaikh Mahfooz Qasmi</div>
                <div className="dash-brand-role">{portalTitle}</div>
              </div>
            </div>
            <button
              type="button"
              className="dash-close-mobile"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="dash-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeTab;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`dash-nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => {
                    onTabChange(item.id);
                    setSidebarOpen(false);
                  }}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="dash-nav-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="dash-sidebar-footer">
            <Link to="/" className="dash-nav-item" style={{ marginBottom: '0.35rem' }}>
              <ExternalLink size={17} />
              <span>Public Website</span>
            </Link>
            <button type="button" className="dash-nav-item dash-logout-btn" onClick={handleLogout}>
              <LogOut size={17} />
              <span>{demoActive ? 'Exit Demo' : 'Sign Out'}</span>
            </button>
          </div>
        </aside>

        <div className="dash-main">
          <header className="dash-topbar no-print">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
              <button
                type="button"
                className="dash-burger"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
              >
                <Menu size={22} />
              </button>

              <div className="dash-breadcrumb">
                <span>{portalTitle}</span>
                <ChevronRight size={14} />
                <strong>{currentNav?.label || 'Dashboard'}</strong>
              </div>
            </div>

            <div className="dash-topbar-actions">
              {onSearchChange && (
                <div className="dash-search-box">
                  <Search size={15} />
                  <input
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Quick search..."
                  />
                </div>
              )}

              {headerExtra}

              <button
                type="button"
                className="theme-toggle-btn"
                onClick={toggleTheme}
                aria-label={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                aria-pressed={theme === 'dark'}
                title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
              </button>

              <div style={{ position: 'relative' }}>
                <button
                  type="button"
                  className="theme-toggle-btn"
                  onClick={() => setNotifOpen((p) => !p)}
                  aria-label="Notifications"
                >
                  <Bell size={16} />
                  {notifications.length > 0 && <span className="notif-dot" />}
                </button>

                {notifOpen && (
                  <div className="notif-dropdown card card-gold">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
                      <strong>Notifications</strong>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                      >
                        <X size={15} />
                      </button>
                    </div>
                    {notifications.length === 0 ? (
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
                        No new notifications.
                      </p>
                    ) : (
                      <div style={{ display: 'grid', gap: '0.5rem', maxHeight: '240px', overflowY: 'auto' }}>
                        {notifications.slice(0, 6).map((n, idx) => (
                          <div
                            key={idx}
                            style={{
                              fontSize: '0.82rem',
                              padding: '0.5rem',
                              borderRadius: '6px',
                              background: 'var(--bg-subtle)'
                            }}
                          >
                            <div style={{ fontWeight: 600 }}>{n.title}</div>
                            <div style={{ color: 'var(--text-muted)' }}>{n.detail}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="dash-profile-pill">
                <div className="dash-avatar">{displayName.slice(0, 1).toUpperCase()}</div>
                <div className="dash-profile-text">
                  <span className="dash-profile-name">{displayName}</span>
                  <span className="dash-profile-role">{displayRole}</span>
                </div>
              </div>
            </div>
          </header>

          <motion.main
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="dash-content"
          >
            {children}
          </motion.main>
        </div>
      </div>
    </div>
  );
}
