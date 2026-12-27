import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';

/**
 * Fetches ONLY the students linked to the authenticated parent's `linkedStudentIds`.
 * Enforced on backend by Firestore Security Rules (`isParentOfStudent(studentId)`).
 */
export async function fetchLinkedStudents(linkedStudentIds = []) {
  if (!isFirebaseConfigured || !db || !linkedStudentIds.length) return [];
  const students = [];
  for (const sid of linkedStudentIds) {
    const snap = await getDoc(doc(db, 'students', sid));
    if (snap.exists()) {
      students.push({ id: snap.id, ...snap.data() });
    }
  }
  return students;
}

export async function fetchStudentProgressForParent(studentId) {
  if (!isFirebaseConfigured || !db || !studentId) return [];
  const snap = await getDocs(
    query(collection(db, 'progress'), where('studentId', '==', studentId))
  );
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
}

export async function fetchStudentAttendanceForParent(studentId) {
  if (!isFirebaseConfigured || !db || !studentId) return [];
  const snap = await getDocs(
    query(collection(db, 'attendance'), where('studentId', '==', studentId))
  );
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

export async function fetchStudentResultsForParent(studentId) {
  if (!isFirebaseConfigured || !db || !studentId) return [];
  const snap = await getDocs(
    query(
      collection(db, 'examResults'),
      where('studentId', '==', studentId),
      where('isPublished', '==', true)
    )
  );
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.publishedAt?.seconds || 0) - (a.publishedAt?.seconds || 0));
}

export async function fetchParentVideos(studentId, linkedStudentIds = []) {
  if (!isFirebaseConfigured || !db) return [];
  const results = new Map();

  // 1. Videos for all parents
  const allParentsSnap = await getDocs(
    query(
      collection(db, 'learningVideos'),
      where('isPublished', '==', true),
      where('targetType', '==', 'all_parents')
    )
  );
  allParentsSnap.docs.forEach((d) => results.set(d.id, { id: d.id, ...d.data() }));

  // 2. Student-specific videos
  if (studentId) {
    const studentSnap = await getDocs(
      query(
        collection(db, 'learningVideos'),
        where('isPublished', '==', true),
        where('targetType', '==', 'student'),
        where('studentId', '==', studentId)
      )
    );
    studentSnap.docs.forEach((d) => results.set(d.id, { id: d.id, ...d.data() }));
  }

  // 3. Program-level videos authorized for linked students
  if (linkedStudentIds.length > 0) {
    const progSnap = await getDocs(
      query(
        collection(db, 'learningVideos'),
        where('isPublished', '==', true),
        where('targetType', '==', 'program'),
        where('allowedStudentIds', 'array-contains-any', linkedStudentIds.slice(0, 10))
      )
    );
    progSnap.docs.forEach((d) => results.set(d.id, { id: d.id, ...d.data() }));
  }

  return Array.from(results.values()).sort((a, b) =>
    (b.publishedDate || '').localeCompare(a.publishedDate || '')
  );
}

export async function fetchParentAnnouncements() {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(
    query(collection(db, 'announcements'), where('audience', 'in', ['parents', 'all']))
  );
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

export async function fetchAuthorizedStudentDocuments(studentId) {
  if (!isFirebaseConfigured || !db || !studentId) return [];
  const snap = await getDocs(
    query(
      collection(db, 'studentDocuments'),
      where('studentId', '==', studentId),
      where('authorizedForParent', '==', true)
    )
  );
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.uploadedAt?.seconds || 0) - (a.uploadedAt?.seconds || 0));
}

export async function submitParentEnquiry(payload) {
  if (!isFirebaseConfigured || !db) throw new Error('Firebase is not configured.');
  await addDoc(collection(db, 'contactMessages'), {
    name: payload.parentName,
    phone: payload.phone || '',
    email: payload.email || '',
    subject: `Parent Enquiry (${payload.studentId}): ${payload.subject}`,
    message: payload.message,
    studentId: payload.studentId,
    parentUid: payload.parentUid,
    status: 'Unread',
    createdAt: serverTimestamp()
  });
}
