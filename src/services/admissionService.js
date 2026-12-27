import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from '../firebase/config';
import { maskAadhaar, validateFile } from '../utils/validators';
import { generateApplicationId as genAppId } from '../utils/formatters';

/**
 * Uploads an admission document privately under `admissions/{applicationId}/{docType}_{timestamp}`.
 * Storage rules permit create-only for applicants and read/delete strictly for Admin.
 */
async function uploadAdmissionFile(applicationId, docKey, file) {
  if (!file) return null;
  const allowPdf = docKey !== 'studentPhoto';
  const check = validateFile(file, { allowPdf });
  if (!check.valid) {
    throw new Error(`${docKey}: ${check.error}`);
  }
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `admissions/${applicationId}/${docKey}_${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);
  const snapshot = await uploadBytes(storageRef, file, { contentType: file.type });
  // Note: getDownloadURL succeeds at upload time for immediate reference; Admin also has full access via Storage SDK.
  const url = await getDownloadURL(snapshot.ref);
  return {
    name: file.name,
    type: file.type,
    size: file.size,
    storagePath,
    url
  };
}

export async function submitAdmissionApplication(formValues, documentFiles) {
  if (!isFirebaseConfigured || !db || !storage) {
    throw new Error(
      'Firebase backend is not configured. Add your Firebase credentials in .env to submit live admissions.'
    );
  }

  const applicationId = genAppId();
  const uploadedDocs = {};

  const docEntries = Object.entries(documentFiles || {}).filter(([, file]) => Boolean(file));
  for (const [key, file] of docEntries) {
    uploadedDocs[key] = await uploadAdmissionFile(applicationId, key, file);
  }

  const aadhaarLast4 = formValues.aadhaarNumber
    ? formValues.aadhaarNumber.replace(/\s+/g, '').slice(-4)
    : '';

  const record = {
    applicationId,
    // Personal Information
    studentName: formValues.studentName.trim(),
    dob: formValues.dob,
    gender: formValues.gender,
    bloodGroup: formValues.bloodGroup || '',
    idProofType: formValues.idProofType || 'Birth Certificate / School ID',
    aadhaarMasked: formValues.aadhaarNumber ? maskAadhaar(formValues.aadhaarNumber) : '',
    aadhaarLast4,
    aadhaarConsentGiven: Boolean(formValues.aadhaarConsentGiven),
    address: formValues.address.trim(),
    city: formValues.city.trim(),
    state: formValues.state.trim(),
    pinCode: formValues.pinCode.trim(),

    // Parent / Guardian Information
    fatherName: formValues.fatherName.trim(),
    motherName: formValues.motherName.trim(),
    guardianName: (formValues.guardianName || '').trim(),
    mobile: formValues.mobile.trim(),
    alternateMobile: (formValues.alternateMobile || '').trim(),
    email: (formValues.email || '').trim(),
    occupation: (formValues.occupation || '').trim(),

    // Educational Information
    previousSchool: (formValues.previousSchool || '').trim(),
    previousClass: (formValues.previousClass || '').trim(),
    previousQualification: (formValues.previousQualification || '').trim(),
    academicDetails: (formValues.academicDetails || '').trim(),
    applyingFor: formValues.applyingFor,

    // Documents metadata
    documents: uploadedDocs,
    studentPhotoUrl: uploadedDocs.studentPhoto?.url || '',

    // Status workflow
    status: 'Submitted',
    adminRemarks: '',
    generatedStudentId: '',
    submittedAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  await setDoc(doc(db, 'admissions', applicationId), record);

  return {
    ...record,
    submittedAtLocal: new Date().toISOString()
  };
}
