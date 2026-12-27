import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { AuthProvider } from './contexts/AuthContext';
import { DemoProvider } from './contexts/DemoContext';
import { ToastProvider } from './contexts/ToastContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LoadingScreen } from './components/common/LoadingScreen';
import ProtectedRoute from './components/common/ProtectedRoute';

const HomePage = lazy(() => import('./pages/HomePage'));
const AdmissionPage = lazy(() => import('./pages/AdmissionPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const ParentDashboard = lazy(() => import('./pages/ParentDashboard'));
const TeacherDashboard = lazy(() => import('./pages/TeacherDashboard'));
const TermsPage = lazy(() => import('./pages/TermsPage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <DemoProvider>
            <AuthProvider>
              <AnimatePresence>
                {showSplash && (
                  <LoadingScreen
                    key="initial-splash"
                    durationSeconds={3}
                    message="Building Knowledge, Character and Faith for a Better Future."
                  />
                )}
              </AnimatePresence>

              <BrowserRouter>
                <Suspense fallback={<LoadingScreen />}>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/admission" element={<AdmissionPage />} />
                    <Route path="/terms" element={<TermsPage />} />
                    <Route path="/privacy" element={<PrivacyPolicyPage />} />

                    {/* Separate Authentication Flows */}
                    <Route path="/admin/login" element={<LoginPage portalType="admin" />} />
                    <Route path="/parent/login" element={<LoginPage portalType="parent" />} />
                    <Route path="/teacher/login" element={<LoginPage portalType="teacher" />} />

                    {/* Role-Protected Dashboards */}
                    <Route
                      path="/admin/*"
                      element={
                        <ProtectedRoute allowedRoles={['admin']}>
                          <AdminDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/parent/*"
                      element={
                        <ProtectedRoute allowedRoles={['parent']}>
                          <ParentDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/teacher/*"
                      element={
                        <ProtectedRoute allowedRoles={['teacher']}>
                          <TeacherDashboard />
                        </ProtectedRoute>
                      }
                    />

                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </AuthProvider>
          </DemoProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
