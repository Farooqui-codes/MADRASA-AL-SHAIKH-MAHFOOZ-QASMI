import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
import { useAuth } from '../../contexts/AuthContext';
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
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const currentNav = navItems.find((n) => n.id === activeTab);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="dash-shell">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div className="dash-mobile-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`dash-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="dash-sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <MadrasaLogo size={46} />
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
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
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
              aria-label="Toggle theme"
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
              <div className="dash-avatar">
                {(profile?.name || 'U').slice(0, 1).toUpperCase()}
              </div>
              <div className="dash-profile-text">
                <span className="dash-profile-name">{profile?.name || 'Authorized User'}</span>
                <span className="dash-profile-role">{profile?.role || 'user'}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="dash-content">{children}</main>
      </div>
    </div>
  );
}
