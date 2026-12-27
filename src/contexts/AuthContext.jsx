import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';
import { logoutUser } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');

  const refreshProfile = async (uid) => {
    if (!uid || !db) return null;
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const data = { uid, ...snap.data() };
      setProfile(data);
      return data;
    }
    return null;
  };

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setAuthError('');
      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      try {
        const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (!snap.exists()) {
          setAuthError('User profile not provisioned in Firestore.');
          await logoutUser();
          setUser(null);
          setProfile(null);
        } else {
          const data = snap.data();
          if (data.active === false) {
            setAuthError('Your account has been deactivated by administration.');
            await logoutUser();
            setUser(null);
            setProfile(null);
          } else {
            setUser(firebaseUser);
            setProfile({ uid: firebaseUser.uid, ...data });
          }
        }
      } catch (err) {
        setAuthError(err.message || 'Unable to verify session.');
        setUser(null);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  const value = {
    user,
    profile,
    role: profile?.role || null,
    loading,
    authError,
    isAuthenticated: Boolean(user && profile),
    isFirebaseConfigured,
    refreshProfile: () => refreshProfile(user?.uid),
    logout: logoutUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
