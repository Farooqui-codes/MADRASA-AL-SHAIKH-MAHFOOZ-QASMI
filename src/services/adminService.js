import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  runTransaction,
  query,
  where,
  serverTimestamp
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, storage, isFirebaseConfigured, getSecondaryAuth } from '../firebase/config';
import { formatStudentId } from '../utils/formatters';
import { validateFile, extractYouTubeId, getYouTubeThumbnail } from '../utils/validators';

function ensureReady() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Please complete .env setup.');
  }
}

/**
 * Recomputes live database counts and saves them to `siteStats/public`
 * so the homepage always displays authentic Firestore numbers without exposing PII.
 */
export async function syncLiveStatistics() {
  ensureReady();
  const [studentsSnap, teachersSnap, programsSnap] = await Promise.all([
    getDocs(collection(db, 'students')),
    getDocs(collection(db, 'teachers')),
    getDocs(collection(db, 'programs'))
  ]);

  let enrolledStudents = 0;
  let farighStudents = 0;

  studentsSnap.forEach((d) => {
    const status = d.data().status;
    if (status === 'Active') enrolledStudents += 1;
    if (status === 'Completed / Farigh') farighStudents += 1;
  });

  const totalTeachers = teachersSnap.size;
  let totalPrograms = 0;
  programsSnap.forEach((d) => {
    if (d.data().isActive !== false) totalPrograms += 1;
  });

  const statsPayload = {
    enrolledStudents,
    farighStudents,
    totalTeachers,
    totalPrograms,
    lastSyncedAt: serverTimestamp()
  };

  await setDoc(doc(db, 'siteStats', 'public'), statsPayload, { merge: true });
  return statsPayload;
}

/**
 * Atomically generates the next unique permanent Student ID (e.g., MSMQ-2026-0001).
 */
export async function generateNextStudentId() {
  ensureReady();
  const year = new Date().getFullYear();
  const counterRef = doc(db, 'counters', `studentId_${year}`);

  const studentId = await runTransaction(db, async (transaction) => {
    const snap = await transaction.get(counterRef);
    const nextSeq = snap.exists() ? (snap.data().seq || 0) + 1 : 1;
    transaction.set(counterRef, { year, seq: nextSeq, updatedAt: serverTimestamp() }, { merge: true });
    return formatStudentId(year, nextSeq);
  });

  // Safety duplicate guard
  const existing = await getDoc(doc(db, 'students', studentId));
  if (existing.exists()) {
    return generateNextStudentId();
  }
  return studentId;
}

// ==================== STUDENTS ====================

export async function fetchAllStudents() {
  ensureReady();
  const snap = await getDocs(collection(db, 'students'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

export async function uploadStudentFile(studentId, folder, file) {
  ensureReady();
  const check = validateFile(file, { allowPdf: folder !== 'photo' });
  if (!check.valid) throw new Error(check.error);
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `students/${studentId}/${folder}_${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);
  const snap = await uploadBytes(storageRef, file, { contentType: file.type });
  const url = await getDownloadURL(snap.ref);
  return { url, storagePath };
}

export async function createOrUpdateStudent(data, photoFile = null, isEdit = false) {
  ensureReady();
  const studentId = isEdit && data.studentId ? data.studentId : await generateNextStudentId();

  let photoUrl = data.photoUrl || '';
  if (photoFile) {
    const uploaded = await uploadStudentFile(studentId, 'photo', photoFile);
    photoUrl = uploaded.url;
  }

  const payload = {
    studentId,
    studentName: data.studentName.trim(),
    dob: data.dob || '',
    gender: data.gender || 'Male',
    bloodGroup: data.bloodGroup || '',
    fatherName: (data.fatherName || '').trim(),
    motherName: (data.motherName || '').trim(),
    guardianName: (data.guardianName || '').trim(),
    mobile: (data.mobile || '').trim(),
    alternateMobile: (data.alternateMobile || '').trim(),
    email: (data.email || '').trim(),
    address: (data.address || '').trim(),
    city: (data.city || 'Malegaon').trim(),
    state: (data.state || 'Maharashtra').trim(),
    pinCode: (data.pinCode || '').trim(),
    program: data.program || '',
    assignedTeacherId: data.assignedTeacherId || '',
    assignedTeacherName: data.assignedTeacherName || '',
    status: data.status || 'Active',
    photoUrl,
    admissionApplicationId: data.admissionApplicationId || '',
    admissionDate: data.admissionDate || new Date().toISOString().slice(0, 10),
    completionDate: data.completionDate || '',
    notes: data.notes || '',
    updatedAt: serverTimestamp()
  };

  if (!isEdit) {
    payload.createdAt = serverTimestamp();
  }

  await setDoc(doc(db, 'students', studentId), payload, { merge: true });
  await syncLiveStatistics();
  return payload;
}

export async function deleteStudentRecord(studentId) {
  ensureReady();
  await deleteDoc(doc(db, 'students', studentId));
  await syncLiveStatistics();
}

// ==================== ADMISSIONS ====================

export async function fetchAllAdmissions() {
  ensureReady();
  const snap = await getDocs(collection(db, 'admissions'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.submittedAt?.seconds || 0) - (a.submittedAt?.seconds || 0));
}

export async function updateAdmissionStatus(applicationId, status, adminRemarks = '') {
  ensureReady();
  await updateDoc(doc(db, 'admissions', applicationId), {
    status,
    adminRemarks,
    updatedAt: serverTimestamp()
  });
}

export async function approveAdmissionAndConvert(application, overrides = {}) {
  ensureReady();
  if (application.generatedStudentId) {
    throw new Error(`Application already converted to Student ID ${application.generatedStudentId}`);
  }
  const studentId = await generateNextStudentId();
  const studentPayload = {
    studentId,
    studentName: application.studentName,
    dob: application.dob || '',
    gender: application.gender || 'Male',
    bloodGroup: application.bloodGroup || '',
    fatherName: application.fatherName || '',
    motherName: application.motherName || '',
    guardianName: application.guardianName || '',
    mobile: application.mobile || '',
    alternateMobile: application.alternateMobile || '',
    email: application.email || '',
    address: application.address || '',
    city: application.city || 'Malegaon',
    state: application.state || 'Maharashtra',
    pinCode: application.pinCode || '',
    program: overrides.program || application.applyingFor || '',
    assignedTeacherId: overrides.assignedTeacherId || '',
    assignedTeacherName: overrides.assignedTeacherName || '',
    status: 'Active',
    photoUrl: application.studentPhotoUrl || '',
    admissionApplicationId: application.applicationId,
    admissionDate: new Date().toISOString().slice(0, 10),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  await setDoc(doc(db, 'students', studentId), studentPayload);
  await updateDoc(doc(db, 'admissions', application.applicationId), {
    status: 'Approved',
    generatedStudentId: studentId,
    adminRemarks: overrides.adminRemarks || 'Approved and converted to permanent student record.',
    updatedAt: serverTimestamp()
  });
  await syncLiveStatistics();
  return studentPayload;
}

// ==================== PROGRESS ====================

export async function fetchAllProgress() {
  ensureReady();
  const snap = await getDocs(collection(db, 'progress'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
}

export async function saveStudentProgress(progressData, editId = null) {
  ensureReady();
  const payload = {
    ...progressData,
    updatedAt: serverTimestamp()
  };
  if (editId) {
    await setDoc(doc(db, 'progress', editId), payload, { merge: true });
    return editId;
  } else {
    const refDoc = await addDoc(collection(db, 'progress'), {
      ...payload,
      createdAt: serverTimestamp()
    });
    return refDoc.id;
  }
}

export async function deleteProgressRecord(id) {
  ensureReady();
  await deleteDoc(doc(db, 'progress', id));
}

// ==================== ATTENDANCE ====================

export async function fetchAttendanceByDate(dateStr) {
  ensureReady();
  const snap = await getDocs(query(collection(db, 'attendance'), where('date', '==', dateStr)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function fetchAttendanceByMonth(monthStr) {
  ensureReady();
  const snap = await getDocs(query(collection(db, 'attendance'), where('month', '==', monthStr)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function saveDailyAttendance(dateStr, records, markedByUid) {
  ensureReady();
  const month = dateStr.slice(0, 7);
  await Promise.all(
    records.map((rec) => {
      const docId = `${rec.studentId}_${dateStr}`;
      return setDoc(
        doc(db, 'attendance', docId),
        {
          studentId: rec.studentId,
          studentName: rec.studentName,
          program: rec.program || '',
          date: dateStr,
          month,
          status: rec.status,
          remarks: rec.remarks || '',
          markedBy: markedByUid,
          updatedAt: serverTimestamp()
        },
        { merge: true }
      );
    })
  );
}

// ==================== EXAMS & RESULTS ====================

export async function fetchAllExams() {
  ensureReady();
  const snap = await getDocs(collection(db, 'exams'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

export async function saveExam(examData, editId = null) {
  ensureReady();
  if (editId) {
    await setDoc(
      doc(db, 'exams', editId),
      { ...examData, updatedAt: serverTimestamp() },
      { merge: true }
    );
    return editId;
  }
  const refDoc = await addDoc(collection(db, 'exams'), {
    ...examData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  return refDoc.id;
}

export async function fetchExamResults(examId = null) {
  ensureReady();
  const q = examId
    ? query(collection(db, 'examResults'), where('examId', '==', examId))
    : collection(db, 'examResults');
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function saveExamResult(resultData) {
  ensureReady();
  const docId = `${resultData.examId}_${resultData.studentId}`;
  await setDoc(
    doc(db, 'examResults', docId),
    {
      ...resultData,
      publishedAt: resultData.isPublished ? serverTimestamp() : null,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
  return docId;
}

// ==================== LEARNING VIDEOS ====================

export async function fetchAllLearningVideos() {
  ensureReady();
  const snap = await getDocs(collection(db, 'learningVideos'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.publishedDate || '').localeCompare(a.publishedDate || ''));
}

export async function saveLearningVideo(videoData, allStudents = [], editId = null) {
  ensureReady();
  const youtubeId = extractYouTubeId(videoData.videoUrl);
  const thumbnailUrl = videoData.thumbnailUrl || getYouTubeThumbnail(videoData.videoUrl) || '';

  // Compute allowedStudentIds for program-level private scoping
  let allowedStudentIds = [];
  if (videoData.targetType === 'program' && videoData.program) {
    allowedStudentIds = allStudents
      .filter((s) => s.program === videoData.program)
      .map((s) => s.studentId);
  } else if (videoData.targetType === 'student' && videoData.studentId) {
    allowedStudentIds = [videoData.studentId];
  }

  const payload = {
    title: videoData.title.trim(),
    description: (videoData.description || '').trim(),
    videoUrl: videoData.videoUrl.trim(),
    youtubeId: youtubeId || '',
    thumbnailUrl,
    targetType: videoData.targetType || 'student',
    studentId: videoData.targetType === 'student' ? videoData.studentId : '',
    program: videoData.targetType === 'program' ? videoData.program : '',
    allowedStudentIds,
    publishedDate: videoData.publishedDate || new Date().toISOString().slice(0, 10),
    isPublished: Boolean(videoData.isPublished),
    updatedAt: serverTimestamp()
  };

  if (editId) {
    await setDoc(doc(db, 'learningVideos', editId), payload, { merge: true });
    return editId;
  }
  const refDoc = await addDoc(collection(db, 'learningVideos'), {
    ...payload,
    createdAt: serverTimestamp()
  });
  return refDoc.id;
}

export async function deleteLearningVideo(id) {
  ensureReady();
  await deleteDoc(doc(db, 'learningVideos', id));
}

// ==================== PARENTS & USERS ====================

export async function fetchAllUsersByRole(role = null) {
  ensureReady();
  const q = role ? query(collection(db, 'users'), where('role', '==', role)) : collection(db, 'users');
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
}

export async function createUserAccountByAdmin({
  email,
  password,
  role,
  name,
  phone = '',
  linkedStudentIds = [],
  assignedClasses = []
}) {
  ensureReady();
  const secAuth = getSecondaryAuth();
  const cred = await createUserWithEmailAndPassword(secAuth, email.trim(), password);
  const newUid = cred.user.uid;
  await setDoc(doc(db, 'users', newUid), {
    role,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    linkedStudentIds,
    assignedClasses,
    active: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
  await signOut(secAuth);
  return newUid;
}

export async function updateUserAccountRecord(uid, updates) {
  ensureReady();
  await updateDoc(doc(db, 'users', uid), {
    ...updates,
    updatedAt: serverTimestamp()
  });
}

// ==================== TEACHERS ====================

export async function fetchAllTeachers() {
  ensureReady();
  const snap = await getDocs(collection(db, 'teachers'));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function saveTeacher(teacherData, editId = null) {
  ensureReady();
  const payload = {
    name: teacherData.name.trim(),
    qualification: (teacherData.qualification || '').trim(),
    specialization: (teacherData.specialization || '').trim(),
    phone: (teacherData.phone || '').trim(),
    email: (teacherData.email || '').trim(),
    assignedClasses: teacherData.assignedClasses || [],
    assignedSubjects: teacherData.assignedSubjects || [],
    active: teacherData.active !== false,
    updatedAt: serverTimestamp()
  };

  if (editId) {
    await setDoc(doc(db, 'teachers', editId), payload, { merge: true });
  } else {
    await addDoc(collection(db, 'teachers'), {
      ...payload,
      createdAt: serverTimestamp()
    });
  }
  await syncLiveStatistics();
}

export async function deleteTeacher(id) {
  ensureReady();
  await deleteDoc(doc(db, 'teachers', id));
  await syncLiveStatistics();
}

// ==================== PROGRAMS ====================

export async function fetchAllProgramsAdmin() {
  ensureReady();
  const snap = await getDocs(collection(db, 'programs'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
}

export async function saveProgram(programData, editId = null) {
  ensureReady();
  const payload = {
    title: programData.title.trim(),
    arabicTitle: (programData.arabicTitle || '').trim(),
    category: (programData.category || 'Islamic Education').trim(),
    duration: (programData.duration || '').trim(),
    eligibility: (programData.eligibility || '').trim(),
    description: (programData.description || '').trim(),
    curriculumHighlights: programData.curriculumHighlights || [],
    order: Number(programData.order || 1),
    isActive: programData.isActive !== false,
    updatedAt: serverTimestamp()
  };
  if (editId) {
    await setDoc(doc(db, 'programs', editId), payload, { merge: true });
  } else {
    await addDoc(collection(db, 'programs'), {
      ...payload,
      createdAt: serverTimestamp()
    });
  }
  await syncLiveStatistics();
}

export async function deleteProgram(id) {
  ensureReady();
  await deleteDoc(doc(db, 'programs', id));
  await syncLiveStatistics();
}

// ==================== ANNOUNCEMENTS ====================

export async function fetchAllAnnouncementsAdmin() {
  ensureReady();
  const snap = await getDocs(collection(db, 'announcements'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

export async function saveAnnouncement(data, editId = null) {
  ensureReady();
  const payload = {
    title: data.title.trim(),
    category: data.category || 'Notice',
    content: data.content.trim(),
    audience: data.audience || 'all',
    eventDate: data.eventDate || '',
    isPinned: Boolean(data.isPinned),
    updatedAt: serverTimestamp()
  };
  if (editId) {
    await setDoc(doc(db, 'announcements', editId), payload, { merge: true });
  } else {
    await addDoc(collection(db, 'announcements'), {
      ...payload,
      createdAt: serverTimestamp()
    });
  }
}

export async function deleteAnnouncement(id) {
  ensureReady();
  await deleteDoc(doc(db, 'announcements', id));
}

// ==================== GALLERY ====================

export async function uploadGalleryMedia(file, meta) {
  ensureReady();
  const isImage = file.type.startsWith('image/');
  if (!isImage) {
    throw new Error('Please upload an image file (JPG, PNG, WebP) or paste a YouTube video link.');
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `gallery/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);
  const snap = await uploadBytes(storageRef, file, { contentType: file.type });
  const url = await getDownloadURL(snap.ref);
  await addDoc(collection(db, 'gallery'), {
    type: 'photo',
    title: meta.title.trim(),
    caption: (meta.caption || '').trim(),
    category: meta.category || 'Campus',
    url,
    storagePath,
    createdAt: serverTimestamp()
  });
}

export async function addGalleryVideo(meta) {
  ensureReady();
  const ytId = extractYouTubeId(meta.url);
  await addDoc(collection(db, 'gallery'), {
    type: 'video',
    title: meta.title.trim(),
    caption: (meta.caption || '').trim(),
    category: meta.category || 'Events',
    url: meta.url.trim(),
    youtubeId: ytId || '',
    thumbnailUrl: getYouTubeThumbnail(meta.url) || '',
    createdAt: serverTimestamp()
  });
}

export async function deleteGalleryItem(item) {
  ensureReady();
  if (item.storagePath) {
    try {
      await deleteObject(ref(storage, item.storagePath));
    } catch {
      // File may already be deleted
    }
  }
  await deleteDoc(doc(db, 'gallery', item.id));
}

// ==================== SITE CONTENT & MESSAGES ====================

export async function saveSiteContent(contentPayload) {
  ensureReady();
  await setDoc(
    doc(db, 'siteContent', 'main'),
    { ...contentPayload, updatedAt: serverTimestamp() },
    { merge: true }
  );
}

export async function fetchAllContactMessages() {
  ensureReady();
  const snap = await getDocs(collection(db, 'contactMessages'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

export async function markMessageStatus(id, status) {
  ensureReady();
  await updateDoc(doc(db, 'contactMessages', id), { status });
}

// ==================== AUTHORIZED STUDENT DOCUMENTS ====================

export async function uploadAuthorizedStudentDocument(studentId, title, category, file, authorizedForParent = true) {
  ensureReady();
  const uploaded = await uploadStudentFile(studentId, 'docs', file);
  await addDoc(collection(db, 'studentDocuments'), {
    studentId,
    title: title.trim(),
    category: category || 'Official Document',
    fileUrl: uploaded.url,
    storagePath: uploaded.storagePath,
    authorizedForParent,
    uploadedAt: serverTimestamp()
  });
}

export async function fetchAllStudentDocuments() {
  ensureReady();
  const snap = await getDocs(collection(db, 'studentDocuments'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.uploadedAt?.seconds || 0) - (a.uploadedAt?.seconds || 0));
}
