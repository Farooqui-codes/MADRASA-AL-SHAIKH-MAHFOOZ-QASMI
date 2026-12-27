import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';
import { DEFAULT_SITE_CONTENT, DEFAULT_STATS } from '../constants/institutionalData';

export function subscribePublicStats(callback) {
  if (!isFirebaseConfigured || !db) {
    callback(DEFAULT_STATS);
    return () => {};
  }
  return onSnapshot(
    doc(db, 'siteStats', 'public'),
    (snap) => {
      if (snap.exists()) {
        callback({ ...DEFAULT_STATS, ...snap.data() });
      } else {
        callback(DEFAULT_STATS);
      }
    },
    () => {
      callback(DEFAULT_STATS);
    }
  );
}

export function subscribeSiteContent(callback) {
  if (!isFirebaseConfigured || !db) {
    callback(DEFAULT_SITE_CONTENT);
    return () => {};
  }
  return onSnapshot(
    doc(db, 'siteContent', 'main'),
    (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        callback({
          ...DEFAULT_SITE_CONTENT,
          ...data,
          hero: { ...DEFAULT_SITE_CONTENT.hero, ...(data.hero || {}) },
          about: { ...DEFAULT_SITE_CONTENT.about, ...(data.about || {}) },
          contact: { ...DEFAULT_SITE_CONTENT.contact, ...(data.contact || {}) },
          social: { ...DEFAULT_SITE_CONTENT.social, ...(data.social || {}) }
        });
      } else {
        callback(DEFAULT_SITE_CONTENT);
      }
    },
    () => {
      callback(DEFAULT_SITE_CONTENT);
    }
  );
}

export async function fetchPublicPrograms() {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(collection(db, 'programs'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((p) => p.isActive !== false)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

export async function fetchPublicAnnouncements() {
  if (!isFirebaseConfigured || !db) return [];
  const q = query(
    collection(db, 'announcements'),
    where('audience', 'in', ['public', 'all']),
    orderBy('createdAt', 'desc')
  );
  try {
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    // Fallback if composite index not yet deployed
    const snap = await getDocs(
      query(collection(db, 'announcements'), where('audience', 'in', ['public', 'all']))
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  }
}

export async function fetchPublicGallery() {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(collection(db, 'gallery'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

export async function submitContactEnquiry(payload) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase backend is not connected yet. Please configure .env first.');
  }
  const ref = await addDoc(collection(db, 'contactMessages'), {
    name: payload.name.trim(),
    phone: payload.phone.trim(),
    email: (payload.email || '').trim(),
    subject: (payload.subject || 'General Enquiry').trim(),
    message: payload.message.trim(),
    status: 'Unread',
    createdAt: serverTimestamp()
  });
  return ref.id;
}

export async function fetchSiteContentOnce() {
  if (!isFirebaseConfigured || !db) return DEFAULT_SITE_CONTENT;
  const snap = await getDoc(doc(db, 'siteContent', 'main'));
  return snap.exists() ? { ...DEFAULT_SITE_CONTENT, ...snap.data() } : DEFAULT_SITE_CONTENT;
}
