import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  ArrowLeft,
  KeyRound,
  Shield,
  Users,
  GraduationCap,
  FlaskConical
} from 'lucide-react';
import MadrasaLogo from '../components/common/MadrasaLogo';
import FirebaseSetupBanner from '../components/common/FirebaseSetupBanner';
import { useAuth } from '../contexts/AuthContext';
import { useDemo } from '../contexts/DemoContext';
import { useToast } from '../contexts/ToastContext';
import { loginWithEmail, requestPasswordReset, logoutUser } from '../services/authService';

const ROLE_META = {
  admin: {
    title: 'Admin Dashboard Login',
    subtitle: 'Authorized Madrasa Administration & Principal Portal',
    icon: Shield
  },
  parent: {
    title: 'Parent Portal Login',
    subtitle: 'View your child’s Quran progress, attendance, report cards & learning videos',
    icon: Users
  },
  teacher: {
    title: 'Teacher (Asatizah) Login',
    subtitle: 'Access assigned classes, attendance & student progress updates',
    icon: GraduationCap
  }
};

export default function LoginPage({ portalType = 'parent' }) {
  const meta = ROLE_META[portalType] || ROLE_META.parent;
  const Icon = meta.icon;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetMode, setResetMode] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { isAuthenticated, role, isFirebaseConfigured } = useAuth();
  const { demoEnabled, demoStore, enterAdminDemo, enterParentDemo } = useDemo();
  const [selectedDemoParent, setSelectedDemoParent] = useState(demoStore.parents[0]?.uid || '');
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured) {
      return toast.error('Firebase is not configured. Use Demo Mode below or check SETUP_GUIDE.md.');
    }
    setSubmitting(true);
    try {
      const { profile } = await loginWithEmail(email, password);
      if (profile.role !== portalType) {
        await logoutUser();
        toast.error(
          `This account has role "${profile.role}". Please sign in through the ${profile.role} login portal.`
        );
        setSubmitting(false);
        return;
      }
      toast.success(`Assalamu Alaikum, ${profile.name}!`);
      navigate(`/${profile.role}`, { replace: true });
    } catch (err) {
      toast.error(err.message || 'Authentication failed. Check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!email.trim()) return toast.error('Enter your registered email address.');
    setSubmitting(true);
    try {
      await requestPasswordReset(email);
      toast.success('Password reset link sent to your email address.');
      setResetMode(false);
    } catch (err) {
      toast.error(err.message || 'Could not send reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLaunchDemo = () => {
    if (portalType === 'admin') {
      enterAdminDemo();
      toast.info('Entered Isolated Admin Demo Mode (Sample Data).');
      navigate('/admin');
    } else if (portalType === 'parent') {
      enterParentDemo(selectedDemoParent);
      toast.info('Entered Isolated Parent Demo Mode (Sample Data).');
      navigate('/parent');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <FirebaseSetupBanner />
      <div
        className="islamic-pattern-dark"
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2.25rem 1rem'
        }}
      >
        <div
          className="card card-gold"
          style={{ width: '100%', maxWidth: '480px', padding: 'clamp(1.25rem, 4vw, 2.2rem)' }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                fontWeight: 600
              }}
            >
              <ArrowLeft size={15} /> Back to Website
            </Link>
            <span className="badge badge-gold">
              <Icon size={13} /> {portalType.toUpperCase()}
            </span>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '1.6rem' }}>
            <div style={{ display: 'inline-block', marginBottom: '0.85rem' }}>
              <MadrasaLogo size={92} />
            </div>
            <h1 style={{ fontSize: '1.8rem', marginBottom: '0.3rem' }}>{meta.title}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: 0 }}>
              {meta.subtitle}
            </p>
          </div>

          {isAuthenticated && (
            <div
              className="card"
              style={{
                background: 'var(--bg-subtle)',
                marginBottom: '1.25rem',
                padding: '0.9rem',
                textAlign: 'center'
              }}
            >
              <p style={{ fontSize: '0.85rem', marginBottom: '0.6rem' }}>
                You are already signed in as <strong>{role}</strong>.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate(`/${role}`)}
              >
                Go to {role} Dashboard
              </button>
            </div>
          )}

          {!resetMode ? (
            <form onSubmit={handleLogin} style={{ display: 'grid', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="email"
                    className="form-control"
                    style={{ paddingLeft: '2.4rem' }}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    required
                  />
                  <Mail
                    size={16}
                    style={{
                      position: 'absolute',
                      left: '0.8rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)'
                    }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="password"
                    className="form-control"
                    style={{ paddingLeft: '2.4rem' }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                  />
                  <Lock
                    size={16}
                    style={{
                      position: 'absolute',
                      left: '0.8rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'var(--text-muted)'
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
                style={{ width: '100%', marginTop: '0.25rem' }}
              >
                {submitting ? 'Authenticating...' : 'Sign In Securely'}
              </button>

              <button
                type="button"
                onClick={() => setResetMode(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--gold-dark)',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Forgot your password? Reset via Email
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} style={{ display: 'grid', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Registered Email</label>
                <input
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your account email"
                  required
                />
              </div>
              <button type="submit" className="btn btn-gold" disabled={submitting}>
                <KeyRound size={16} />
                {submitting ? 'Sending...' : 'Send Reset Link'}
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setResetMode(false)}
              >
                Back to Sign In
              </button>
            </form>
          )}

          {/* Client Presentation Demo Mode Launcher (Isolated from Firebase) */}
          {demoEnabled && (portalType === 'admin' || portalType === 'parent') && (
            <div
              style={{
                marginTop: '1.4rem',
                padding: '1rem',
                borderRadius: '10px',
                background: 'var(--bg-subtle)',
                border: '1px dashed var(--gold)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.4rem' }}>
                <FlaskConical size={15} color="#07583D" />
                <strong style={{ fontSize: '0.86rem' }}>Client Presentation Demo Mode</strong>
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                Preview the full {portalType === 'admin' ? 'Admin' : 'Parent'} Dashboard using
                isolated sample data without modifying real Firebase records.
              </p>

              {portalType === 'parent' && (
                <select
                  className="form-control"
                  style={{ marginBottom: '0.65rem', fontSize: '0.84rem' }}
                  value={selectedDemoParent}
                  onChange={(e) => setSelectedDemoParent(e.target.value)}
                >
                  {demoStore.parents.map((p) => (
                    <option key={p.uid} value={p.uid}>
                      {p.name} — {p.note}
                    </option>
                  ))}
                </select>
              )}

              <button
                type="button"
                className="btn btn-gold btn-sm"
                style={{ width: '100%' }}
                onClick={handleLaunchDemo}
              >
                <FlaskConical size={14} />
                Explore {portalType === 'admin' ? 'Admin' : 'Parent'} Dashboard (Demo Data)
              </button>
            </div>
          )}

          {/* Switch Portal Links */}
          <div
            style={{
              marginTop: '1.4rem',
              paddingTop: '1.1rem',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
              fontSize: '0.82rem',
              color: 'var(--text-muted)'
            }}
          >
            {portalType !== 'parent' && <Link to="/parent/login">Parent Login</Link>}
            {portalType !== 'teacher' && <Link to="/teacher/login">Teacher Login</Link>}
            {portalType !== 'admin' && <Link to="/admin/login">Admin Login</Link>}
          </div>
        </div>
      </div>
    </div>
  );
}
