import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useDemo } from '../../contexts/DemoContext';
import { LoadingScreen } from './LoadingScreen';

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { loading, isAuthenticated, role } = useAuth();
  const { demoActive, demoRole } = useDemo();
  const location = useLocation();

  // Isolated Client Demo Mode access (strictly separated from Firebase production)
  if (demoActive && demoRole && (allowedRoles.length === 0 || allowedRoles.includes(demoRole))) {
    return children;
  }

  if (loading) {
    return <LoadingScreen message="Verifying authorized credentials..." />;
  }

  if (!isAuthenticated) {
    const loginPath = location.pathname.startsWith('/admin')
      ? '/admin/login'
      : location.pathname.startsWith('/teacher')
      ? '/teacher/login'
      : '/parent/login';
    return <Navigate to={loginPath} state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    const fallback =
      role === 'admin' ? '/admin' : role === 'teacher' ? '/teacher' : '/parent';
    return <Navigate to={fallback} replace />;
  }

  return children;
}
