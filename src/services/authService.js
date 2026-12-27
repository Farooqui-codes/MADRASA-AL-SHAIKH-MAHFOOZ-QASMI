import {
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential
} from 'firebase/auth';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';

export async function loginWithEmail(email, password) {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured. Please check SETUP_GUIDE.md.');
  }
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  const profileRef = doc(db, 'users', cred.user.uid);
  const snap = await getDoc(profileRef);
  if (!snap.exists()) {
    await signOut(auth);
    throw new Error(
      'Account profile not found in database. Contact Madrasa administration to provision your role.'
    );
  }
  const profile = snap.data();
  if (profile.active === false) {
    await signOut(auth);
    throw new Error('This account has been deactivated. Please contact the Madrasa office.');
  }
  return { user: cred.user, profile: { uid: cred.user.uid, ...profile } };
}

export async function logoutUser() {
  if (!isFirebaseConfigured || !auth) return;
  await signOut(auth);
}

export async function requestPasswordReset(email) {
  if (!isFirebaseConfigured) {
    throw new Error('Firebase is not configured.');
  }
  await sendPasswordResetEmail(auth, email.trim());
}

export async function changeCurrentPassword(currentPassword, newPassword) {
  if (!isFirebaseConfigured || !auth?.currentUser) {
    throw new Error('Not authenticated.');
  }
  const user = auth.currentUser;
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

export async function updateOwnProfile(uid, updates) {
  if (!isFirebaseConfigured) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, 'users', uid), {
    ...updates,
    updatedAt: serverTimestamp()
  });
}
