// STRICTLY ISOLATED DEMONSTRATION DATASET
// Never mixed with live Firestore production data and never written to Firebase.
// Designed for realistic client presentations across Homepage, Admin Dashboard, Parent Dashboard, and WhatsApp Broadcasts.

import { DEFAULT_SITE_CONTENT } from '../constants/institutionalData.js';

const today = new Date();
const currentMonth = today.toISOString().slice(0, 7);

function makeSvgCard(title, subtitle, accent = '#07583D') {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='900' height='560' viewBox='0 0 900 560'>
    <defs>
      <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0%' stop-color='#09142E'/>
        <stop offset='60%' stop-color='${accent}'/>
        <stop offset='100%' stop-color='#101F43'/>
      </linearGradient>
    </defs>
    <rect width='900' height='560' fill='url(#g)'/>
    <g stroke='#C9A34E' stroke-opacity='0.22' fill='none' stroke-width='1.5'>
      <circle cx='450' cy='280' r='190'/>
      <circle cx='450' cy='280' r='155'/>
      <polygon points='450,70 500,230 660,280 500,330 450,490 400,330 240,280 400,230'/>
    </g>
    <rect x='42' y='42' width='816' height='476' rx='18' fill='none' stroke='#C9A34E' stroke-opacity='0.5' stroke-width='2'/>
    <text x='450' y='262' text-anchor='middle' fill='#E5CA84' font-family='Georgia, serif' font-size='36' font-weight='bold'>${title}</text>
    <text x='450' y='310' text-anchor='middle' fill='#F8F6EF' font-family='Arial, sans-serif' font-size='20'>${subtitle}</text>
    <text x='450' y='455' text-anchor='middle' fill='#C9A34E' font-family='Arial, sans-serif' font-size='15' letter-spacing='3'>MADRASA AL SHAIKH MAHFOOZ QASMI • MALEGAON</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_PROGRAMS = [
  {
    id: 'demo-prog-1',
    title: 'Nazira Quran & Tajweed',
    arabicTitle: 'ناظرہ قرآن و تجوید',
    category: 'Foundational Quran',
    duration: '1 – 2 Years',
    eligibility: 'Age 5+ Years (Beginners Welcome)',
    description:
      'Step-by-step Makharij mastery, Noorani Qaida, and fluent Quran recitation according to authentic rules of Tajweed.',
    curriculumHighlights: [
      'Noorani Qaida & Makharij-ul-Huroof',
      'Complete 30-Para Nazira with Tajweed',
      'Daily Masnoon Duas & Salah Practice',
      'Foundational Akhlaq & Islamic Manners'
    ],
    order: 1,
    isActive: true
  },
  {
    id: 'demo-prog-2',
    title: 'Hifz-ul-Quran',
    arabicTitle: 'حفظ القرآن الکریم',
    category: 'Memorization',
    duration: '3 – 4 Years',
    eligibility: 'Fluent Nazira with Tajweed',
    description:
      'Structured Quran memorization circles featuring daily Sabq, Sabqi, and Manzil revision logs under qualified Huffaz.',
    curriculumHighlights: [
      'Personalized Daily Sabq & Sabqi Plan',
      'Weekly Daur & Para Evaluations',
      'Tajweed Correction & Qiraat Rhythm',
      'Regular Parent Progress Briefings'
    ],
    order: 2,
    isActive: true
  },
  {
    id: 'demo-prog-3',
    title: 'Alimiyat (Dars-e-Nizami)',
    arabicTitle: 'عالمیت و علومِ اسلامیہ',
    category: 'Islamic Scholarship',
    duration: '6 – 8 Years',
    eligibility: 'Primary Education / Hifz Preferred',
    description:
      'Comprehensive classical Islamic scholarship covering Arabic grammar, Tafsir, Hadith, Usul al-Fiqh, and Seerah.',
    curriculumHighlights: [
      'Nahw & Sarf (Arabic Grammar Mastery)',
      'Fiqh, Usul al-Fiqh & Aqeedah',
      'Mishkat & Sihah Sittah Hadith Studies',
      'Oratory, Writing & Character Tarbiyah'
    ],
    order: 3,
    isActive: true
  },
  {
    id: 'demo-prog-4',
    title: 'Arabic & Islamic Studies',
    arabicTitle: 'اللغة العربية والدراسات الإسلامية',
    category: 'Part-Time / School Track',
    duration: '2 Years',
    eligibility: 'School-Going Students (Age 8–16)',
    description:
      'Evening and morning batches designed for school students to build strong Arabic comprehension, Fiqh, and Deeni confidence.',
    curriculumHighlights: [
      'Conversational & Classical Arabic',
      'Essential Fiqh of Worship & Transactions',
      'Seerah of Prophet Muhammad (SAW)',
      'Character & Moral Discipline'
    ],
    order: 4,
    isActive: true
  }
];

export const DEMO_TEACHERS = [
  {
    id: 'demo-tch-1',
    name: 'Maulana Abdul Qadir Qasmi',
    qualification: 'Fazil-e-Deoband (Qasmi)',
    specialization: 'Tafsir, Hadith & Alimiyat Lead',
    phone: '+91 98230 11001',
    email: 'aq.qasmi@demo-msmq.org',
    assignedClasses: ['Alimiyat (Dars-e-Nizami)'],
    assignedSubjects: ['Tafsir', 'Hadith', 'Fiqh'],
    active: true
  },
  {
    id: 'demo-tch-2',
    name: 'Qari Rizwan Ahmad Nadwi',
    qualification: 'Qari Sabaa & Alim',
    specialization: 'Tajweed & Qiraat',
    phone: '+91 98230 11002',
    email: 'rizwan.qari@demo-msmq.org',
    assignedClasses: ['Nazira Quran & Tajweed', 'Hifz-ul-Quran'],
    assignedSubjects: ['Tajweed', 'Nazira Quran'],
    active: true
  },
  {
    id: 'demo-tch-3',
    name: 'Hafiz Tariq Mahmood',
    qualification: 'Hafiz-ul-Quran, Alim',
    specialization: 'Hifz & Murajaah Supervision',
    phone: '+91 98230 11003',
    email: 'tariq.hifz@demo-msmq.org',
    assignedClasses: ['Hifz-ul-Quran'],
    assignedSubjects: ['Hifz Sabq', 'Manzil Revision'],
    active: true
  },
  {
    id: 'demo-tch-4',
    name: 'Mufti Salman Qasmi',
    qualification: 'Mufti & Takhasus fil-Fiqh',
    specialization: 'Fiqh & Islamic Jurisprudence',
    phone: '+91 98230 11004',
    email: 'salman.mufti@demo-msmq.org',
    assignedClasses: ['Alimiyat (Dars-e-Nizami)', 'Arabic & Islamic Studies'],
    assignedSubjects: ['Fiqh', 'Aqeedah', 'Tarbiyah'],
    active: true
  },
  {
    id: 'demo-tch-5',
    name: 'Maulana Zubair Alam',
    qualification: 'Alim & M.A. Arabic',
    specialization: 'Arabic Grammar (Nahw & Sarf)',
    phone: '+91 98230 11005',
    email: 'zubair.arabic@demo-msmq.org',
    assignedClasses: ['Arabic & Islamic Studies', 'Alimiyat (Dars-e-Nizami)'],
    assignedSubjects: ['Arabic Grammar', 'Seerah'],
    active: true
  },
  {
    id: 'demo-tch-6',
    name: 'Hafiz Anas Farooqui',
    qualification: 'Hafiz & Qari',
    specialization: 'Noorani Qaida & Primary Nazira',
    phone: '+91 98230 11006',
    email: 'anas.nazira@demo-msmq.org',
    assignedClasses: ['Nazira Quran & Tajweed'],
    assignedSubjects: ['Noorani Qaida', 'Nazira', 'Duas'],
    active: true
  }
];

const STUDENT_SEEDS = [
  ['MSMQ-2026-0001', 'Zaid Abdul Rahman Shaikh', 'Haji Abdul Rahman Shaikh', 'Amina Begum', '+91 98231 44001', 'Hifz-ul-Quran', 'demo-tch-3', 'Hafiz Tariq Mahmood', 'Active', '2026-01-10', '2014-05-14'],
  ['MSMQ-2026-0002', 'Hamza Abdul Rahman Shaikh', 'Haji Abdul Rahman Shaikh', 'Amina Begum', '+91 98231 44001', 'Nazira Quran & Tajweed', 'demo-tch-6', 'Hafiz Anas Farooqui', 'Active', '2026-01-10', '2017-08-22'],
  ['MSMQ-2026-0003', 'Huzaifa Yusuf Ansari', 'Mohd Yusuf Ansari', 'Rukhsar Ansari', '+91 98231 44002', 'Alimiyat (Dars-e-Nizami)', 'demo-tch-1', 'Maulana Abdul Qadir Qasmi', 'Active', '2026-01-12', '2011-03-04'],
  ['MSMQ-2026-0004', 'Bilal Imran Qureshi', 'Imran Ahmad Qureshi', 'Shabana Qureshi', '+91 98231 44003', 'Hifz-ul-Quran', 'demo-tch-3', 'Hafiz Tariq Mahmood', 'Active', '2026-01-14', '2013-11-19'],
  ['MSMQ-2026-0005', 'Ayesha Imran Qureshi', 'Imran Ahmad Qureshi', 'Shabana Qureshi', '+91 98231 44003', 'Arabic & Islamic Studies', 'demo-tch-5', 'Maulana Zubair Alam', 'Active', '2026-01-14', '2015-02-28'],
  ['MSMQ-2026-0006', 'Umar Salman Pathan', 'Salman Khan Pathan', 'Farzana Pathan', '+91 98231 44004', 'Nazira Quran & Tajweed', 'demo-tch-2', 'Qari Rizwan Ahmad Nadwi', 'Active', '2026-01-18', '2016-07-09'],
  ['MSMQ-2026-0007', 'Saad Farhan Momin', 'Farhan Raza Momin', 'Nazia Momin', '+91 98231 44005', 'Hifz-ul-Quran', 'demo-tch-3', 'Hafiz Tariq Mahmood', 'Active', '2026-01-20', '2014-09-12'],
  ['MSMQ-2026-0008', 'Talha Saeed Shaikh', 'Saeed Ahmed Shaikh', 'Rehana Shaikh', '+91 98231 44006', 'Alimiyat (Dars-e-Nizami)', 'demo-tch-4', 'Mufti Salman Qasmi', 'Active', '2026-02-01', '2010-12-03'],
  ['MSMQ-2026-0009', 'Ayan Nadeem Mansoori', 'Nadeem Mansoori', 'Saira Mansoori', '+91 98231 44007', 'Nazira Quran & Tajweed', 'demo-tch-6', 'Hafiz Anas Farooqui', 'Active', '2026-02-04', '2017-01-17'],
  ['MSMQ-2026-0010', 'Muaaz Irfan Bagwan', 'Irfan Bagwan', 'Yasmin Bagwan', '+91 98231 44008', 'Hifz-ul-Quran', 'demo-tch-2', 'Qari Rizwan Ahmad Nadwi', 'Active', '2026-02-06', '2013-06-21'],
  ['MSMQ-2026-0011', 'Abdullah Rashid Patel', 'Rashid Patel', 'Heena Patel', '+91 98231 44009', 'Arabic & Islamic Studies', 'demo-tch-5', 'Maulana Zubair Alam', 'Active', '2026-02-11', '2012-04-30'],
  ['MSMQ-2026-0012', 'Rayyan Aslam Tamboli', 'Aslam Tamboli', 'Nargis Tamboli', '+91 98231 44010', 'Nazira Quran & Tajweed', 'demo-tch-6', 'Hafiz Anas Farooqui', 'Active', '2026-02-15', '2016-10-11'],
  ['MSMQ-2026-0013', 'Ibrahim Khalid Khatik', 'Khalid Khatik', 'Samina Khatik', '+91 98231 44011', 'Hifz-ul-Quran', 'demo-tch-3', 'Hafiz Tariq Mahmood', 'Active', '2026-02-19', '2014-01-25'],
  ['MSMQ-2026-0014', 'Zainab Waqar Sayyed', 'Waqar Ali Sayyed', 'Farha Sayyed', '+91 98231 44012', 'Arabic & Islamic Studies', 'demo-tch-5', 'Maulana Zubair Alam', 'Active', '2026-02-22', '2015-08-08'],
  ['MSMQ-2026-0015', 'Sufiyan Akram Shaikh', 'Akram Shaikh', 'parveen Shaikh', '+91 98231 44013', 'Hifz-ul-Quran', 'demo-tch-3', 'Hafiz Tariq Mahmood', 'Completed / Farigh', '2023-03-01', '2011-09-14'],
  ['MSMQ-2026-0016', 'Hammad Nasir Ansari', 'Nasir Ansari', 'Rubina Ansari', '+91 98231 44014', 'Alimiyat (Dars-e-Nizami)', 'demo-tch-1', 'Maulana Abdul Qadir Qasmi', 'Completed / Farigh', '2020-04-10', '2007-11-02'],
  ['MSMQ-2026-0017', 'Affan Haroon Deshmukh', 'Haroon Deshmukh', 'Shagufta Deshmukh', '+91 98231 44015', 'Nazira Quran & Tajweed', 'demo-tch-2', 'Qari Rizwan Ahmad Nadwi', 'Completed / Farigh', '2024-06-15', '2014-03-19'],
  ['MSMQ-2026-0018', 'Arqam Rizwan Shaikh', 'Rizwan Shaikh', 'Tabassum Shaikh', '+91 98231 44016', 'Nazira Quran & Tajweed', 'demo-tch-6', 'Hafiz Anas Farooqui', 'Transferred', '2026-01-25', '2015-05-05']
];

export const DEMO_STUDENTS = STUDENT_SEEDS.map((s) => ({
  id: s[0],
  studentId: s[0],
  studentName: s[1],
  fatherName: s[2],
  motherName: s[3],
  mobile: s[4],
  program: s[5],
  assignedTeacherId: s[6],
  assignedTeacherName: s[7],
  status: s[8],
  admissionDate: s[9],
  dob: s[10],
  gender: s[1].startsWith('Ayesha') || s[1].startsWith('Zainab') ? 'Female' : 'Male',
  address: 'Nayapura / Camp Road Locality',
  city: 'Malegaon',
  state: 'Maharashtra',
  pinCode: '423203',
  completionDate: s[8] === 'Completed / Farigh' ? '2026-03-20' : '',
  photoUrl: ''
}));

export const DEMO_PARENTS = [
  {
    uid: 'demo-parent-1',
    name: 'Haji Abdul Rahman Shaikh',
    email: 'abdulrahman.parent@demo-msmq.org',
    phone: '+91 98231 44001',
    role: 'parent',
    active: true,
    whatsappOptIn: true,
    linkedStudentIds: ['MSMQ-2026-0001', 'MSMQ-2026-0002'],
    note: 'Multi-child parent (Hifz + Nazira)'
  },
  {
    uid: 'demo-parent-2',
    name: 'Mohd Yusuf Ansari',
    email: 'yusuf.ansari@demo-msmq.org',
    phone: '+91 98231 44002',
    role: 'parent',
    active: true,
    whatsappOptIn: true,
    linkedStudentIds: ['MSMQ-2026-0003'],
    note: 'Alimiyat track parent'
  },
  {
    uid: 'demo-parent-3',
    name: 'Imran Ahmad Qureshi',
    email: 'imran.qureshi@demo-msmq.org',
    phone: '+91 98231 44003',
    role: 'parent',
    active: true,
    whatsappOptIn: true,
    linkedStudentIds: ['MSMQ-2026-0004', 'MSMQ-2026-0005'],
    note: 'Two children (Hifz + Arabic Studies)'
  },
  {
    uid: 'demo-parent-4',
    name: 'Salman Khan Pathan',
    email: 'salman.pathan@demo-msmq.org',
    phone: '+91 98231 44004',
    role: 'parent',
    active: true,
    whatsappOptIn: true,
    linkedStudentIds: ['MSMQ-2026-0006'],
    note: 'Nazira & Tajweed parent'
  },
  {
    uid: 'demo-parent-5',
    name: 'Farhan Raza Momin',
    email: 'farhan.momin@demo-msmq.org',
    phone: '+91 98231 44005',
    role: 'parent',
    active: true,
    whatsappOptIn: false,
    linkedStudentIds: ['MSMQ-2026-0007'],
    note: 'Opted out of WhatsApp broadcasts (SMS/Portal only)'
  }
];

export const DEMO_ADMISSIONS = [
  {
    id: 'APP-2026-1001',
    applicationId: 'APP-2026-1001',
    studentName: 'Zaid Abdul Rahman Shaikh',
    dob: '2014-05-14',
    gender: 'Male',
    fatherName: 'Haji Abdul Rahman Shaikh',
    motherName: 'Amina Begum',
    mobile: '+91 98231 44001',
    email: 'abdulrahman.parent@demo-msmq.org',
    address: 'Lane 4, Nayapura',
    city: 'Malegaon',
    state: 'Maharashtra',
    pinCode: '423203',
    applyingFor: 'Hifz-ul-Quran',
    previousSchool: 'Al-Falah Primary School',
    previousQualification: 'Completed Nazira 30 Paras',
    status: 'Approved',
    generatedStudentId: 'MSMQ-2026-0001',
    adminRemarks: 'Verified & enrolled in Hifz Circle A.',
    documents: {},
    submittedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 14 }
  },
  {
    id: 'APP-2026-1002',
    applicationId: 'APP-2026-1002',
    studentName: 'Maaz Tariq Siddiqui',
    dob: '2016-04-02',
    gender: 'Male',
    fatherName: 'Tariq Siddiqui',
    motherName: 'Nadia Siddiqui',
    mobile: '+91 98231 55101',
    email: 'tariq.siddiqui@example.com',
    address: 'Islampura Main Road',
    city: 'Malegaon',
    state: 'Maharashtra',
    pinCode: '423203',
    applyingFor: 'Nazira Quran & Tajweed',
    previousSchool: 'Iqra Urdu School',
    previousQualification: 'Noorani Qaida Completed',
    status: 'Submitted',
    generatedStudentId: '',
    adminRemarks: '',
    documents: {},
    submittedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 1 }
  },
  {
    id: 'APP-2026-1003',
    applicationId: 'APP-2026-1003',
    studentName: 'Hassan Jawaid Pinjari',
    dob: '2013-09-18',
    gender: 'Male',
    fatherName: 'Jawaid Pinjari',
    motherName: 'Shahnaz Pinjari',
    mobile: '+91 98231 55102',
    email: 'jawaid.p@example.com',
    address: 'Ayesha Nagar',
    city: 'Malegaon',
    state: 'Maharashtra',
    pinCode: '423203',
    applyingFor: 'Hifz-ul-Quran',
    previousSchool: 'Madrasa Darul Uloom Primary',
    previousQualification: '3 Paras Memorized',
    status: 'Under Review',
    generatedStudentId: '',
    adminRemarks: 'Scheduled oral Tajweed test with Qari Rizwan.',
    documents: {},
    submittedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 3 }
  },
  {
    id: 'APP-2026-1004',
    applicationId: 'APP-2026-1004',
    studentName: 'Arsalan Firoz Shaikh',
    dob: '2015-01-27',
    gender: 'Male',
    fatherName: 'Firoz Shaikh',
    motherName: 'Kausar Shaikh',
    mobile: '+91 98231 55103',
    address: 'Azad Nagar',
    city: 'Malegaon',
    state: 'Maharashtra',
    pinCode: '423203',
    applyingFor: 'Arabic & Islamic Studies',
    previousSchool: 'Municipal Urdu School No. 7',
    previousQualification: '4th Standard',
    status: 'Documents Required',
    generatedStudentId: '',
    adminRemarks: 'Please submit clear Birth Certificate copy.',
    documents: {},
    submittedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 5 }
  },
  {
    id: 'APP-2026-1005',
    applicationId: 'APP-2026-1005',
    studentName: 'Saquib Anwar Khan',
    dob: '2012-07-11',
    gender: 'Male',
    fatherName: 'Anwar Khan',
    motherName: 'Razia Khan',
    mobile: '+91 98231 55104',
    address: 'Camp Area',
    city: 'Malegaon',
    state: 'Maharashtra',
    pinCode: '423203',
    applyingFor: 'Alimiyat (Dars-e-Nizami)',
    previousSchool: 'National High School',
    previousQualification: '7th Std + Complete Nazira',
    status: 'Submitted',
    generatedStudentId: '',
    adminRemarks: '',
    documents: {},
    submittedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 2 }
  },
  {
    id: 'APP-2026-1006',
    applicationId: 'APP-2026-1006',
    studentName: 'Numan Shoeb Shaikh',
    dob: '2019-11-05',
    gender: 'Male',
    fatherName: 'Shoeb Shaikh',
    motherName: 'Sana Shaikh',
    mobile: '+91 98231 55105',
    address: 'Soygaon',
    city: 'Malegaon',
    state: 'Maharashtra',
    pinCode: '423203',
    applyingFor: 'Nazira Quran & Tajweed',
    previousSchool: 'None',
    previousQualification: 'Beginner',
    status: 'Rejected',
    generatedStudentId: '',
    adminRemarks: 'Below minimum age requirement for residential batch; invited to re-apply next term.',
    documents: {},
    submittedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 9 }
  }
];

export const DEMO_PROGRESS = [
  {
    id: 'demo-prog-rec-1',
    studentId: 'MSMQ-2026-0001',
    studentName: 'Zaid Abdul Rahman Shaikh',
    program: 'Hifz-ul-Quran',
    term: 'Term 1 — 2026',
    academicPerformance: 92,
    quranReading: 'Fluent with accurate Makharij & Ghunnah',
    currentSurah: 'Surah Al-Isra (Bani Israel)',
    currentPara: 'Para 15',
    memorizationStatus: '14 Paras Memorized (Sabq: 1 Page/Day)',
    revisionStatus: 'Manzil & Sabqi Strong — Zero Mistakes in Weekly Daur',
    islamicStudies: 'Completed Wudu, Salah & Fasting chapters in Fiqh',
    arabicLearning: 'Basic Quranic Vocabulary & Duas',
    achievements: '1st Position in Monthly Hifz Revision Circle',
    areasForImprovement: 'Maintain steady pace on Mutashabihat verses',
    teacherRemarks: 'MashAllah, Zaid is highly disciplined, punctual for Fajr circle, and displays noble Adab.',
    updatedBy: 'Hafiz Tariq Mahmood',
    updatedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 2 },
    categories: [
      { label: 'Quran Reading (Nazira & Tajweed)', score: 94, remarks: 'Excellent Makharij' },
      { label: 'Hifz-ul-Quran Memorization', score: 95, remarks: '14 Paras solid' },
      { label: 'Islamic Studies (Fiqh & Seerah)', score: 88, remarks: 'Very attentive' },
      { label: 'Arabic Language & Grammar', score: 86, remarks: 'Good vocabulary' },
      { label: 'Akhlaq, Adab & Daily Discipline', score: 97, remarks: 'Exemplary conduct' }
    ]
  },
  {
    id: 'demo-prog-rec-2',
    studentId: 'MSMQ-2026-0002',
    studentName: 'Hamza Abdul Rahman Shaikh',
    program: 'Nazira Quran & Tajweed',
    term: 'Term 1 — 2026',
    academicPerformance: 85,
    quranReading: 'Para 12 Nazira with guided Tajweed',
    currentSurah: 'Surah Hud',
    currentPara: 'Para 12',
    memorizationStatus: 'Last 15 Surahs of Amma Para memorized',
    revisionStatus: 'Daily home practice recommended for Madd rules',
    islamicStudies: 'Memorized 25 Masnoon Duas & 6 Kalimas',
    arabicLearning: 'Alphabet articulation & Harakaat mastery',
    achievements: 'Best Handwriting in Islamic Workbook',
    areasForImprovement: 'Practice Qalqalah letters during rapid reading',
    teacherRemarks: 'Hamza is enthusiastic and improves steadily every week.',
    updatedBy: 'Hafiz Anas Farooqui',
    updatedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 3 },
    categories: [
      { label: 'Quran Reading (Nazira & Tajweed)', score: 86, remarks: 'Good fluency' },
      { label: 'Hifz-ul-Quran Memorization', score: 82, remarks: 'Short Surahs' },
      { label: 'Islamic Studies (Fiqh & Seerah)', score: 88, remarks: 'Knows Duas well' },
      { label: 'Arabic Language & Grammar', score: 80, remarks: 'Improving' },
      { label: 'Akhlaq, Adab & Daily Discipline', score: 90, remarks: 'Polite & respectful' }
    ]
  },
  {
    id: 'demo-prog-rec-3',
    studentId: 'MSMQ-2026-0003',
    studentName: 'Huzaifa Yusuf Ansari',
    program: 'Alimiyat (Dars-e-Nizami)',
    term: 'Term 1 — 2026',
    academicPerformance: 91,
    quranReading: 'Complete Nazira + Advanced Tajweed',
    currentSurah: 'Surah Al-Baqarah (Tafsir)',
    currentPara: 'Para 2 (Tafsir Study)',
    memorizationStatus: 'Selected Hadith (40 Nawawi Completed)',
    revisionStatus: 'Strong grasp of Nahw Mir & Mizan-us-Sarf',
    islamicStudies: 'Nur-ul-Idah Taharah & Salah Completed',
    arabicLearning: '94% in Arabic Syntax & Conjugation',
    achievements: 'Topped Mid-Term Arabic Grammar Oral Exam',
    areasForImprovement: 'Expand Urdu-to-Arabic composition practice',
    teacherRemarks: 'Dedicated Talib-e-Ilm with sharp analytical understanding.',
    updatedBy: 'Maulana Abdul Qadir Qasmi',
    updatedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 1 },
    categories: [
      { label: 'Quran Reading (Nazira & Tajweed)', score: 90, remarks: 'Accurate' },
      { label: 'Hifz-ul-Quran Memorization', score: 88, remarks: '40 Hadith memorized' },
      { label: 'Islamic Studies (Fiqh & Seerah)', score: 93, remarks: 'Strong Fiqh' },
      { label: 'Arabic Language & Grammar', score: 94, remarks: 'Top scorer' },
      { label: 'Akhlaq, Adab & Daily Discipline', score: 92, remarks: 'Consistent' }
    ]
  },
  {
    id: 'demo-prog-rec-4',
    studentId: 'MSMQ-2026-0004',
    studentName: 'Bilal Imran Qureshi',
    program: 'Hifz-ul-Quran',
    term: 'Term 1 — 2026',
    academicPerformance: 88,
    quranReading: 'Fluent & Melodious Recitation',
    currentSurah: 'Surah Yunus',
    currentPara: 'Para 11',
    memorizationStatus: '10 Paras Completed',
    revisionStatus: 'Consistent Sabqi, needs slightly more Manzil revision',
    islamicStudies: 'Basic Fiqh & Seerah of Makkah Period',
    arabicLearning: 'Quranic Root Words Level 1',
    achievements: 'Selected for Annual Qiraat Recitation',
    areasForImprovement: 'Increase weekend Manzil revision by 1/2 Para',
    teacherRemarks: 'Very promising voice and strong memorization retention.',
    updatedBy: 'Hafiz Tariq Mahmood',
    updatedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 4 },
    categories: [
      { label: 'Quran Reading (Nazira & Tajweed)', score: 91, remarks: 'Melodious' },
      { label: 'Hifz-ul-Quran Memorization', score: 87, remarks: '10 Paras' },
      { label: 'Islamic Studies (Fiqh & Seerah)', score: 85, remarks: 'Good' },
      { label: 'Arabic Language & Grammar', score: 84, remarks: 'Steady' },
      { label: 'Akhlaq, Adab & Daily Discipline', score: 92, remarks: 'Respectful' }
    ]
  },
  {
    id: 'demo-prog-rec-5',
    studentId: 'MSMQ-2026-0005',
    studentName: 'Ayesha Imran Qureshi',
    program: 'Arabic & Islamic Studies',
    term: 'Term 1 — 2026',
    academicPerformance: 94,
    quranReading: 'Fluent Tajweed',
    currentSurah: 'Surah Yasin',
    currentPara: 'Para 22',
    memorizationStatus: 'Surah Mulk, Rahman & Yasin memorized',
    revisionStatus: 'Excellent weekly revision',
    islamicStudies: 'Fiqh of Purification & Women in Islam',
    arabicLearning: 'Madinah Arabic Book 1 Completed',
    achievements: '100% Attendance & Class Topper',
    areasForImprovement: 'Continue conversational Arabic practice',
    teacherRemarks: 'Outstanding discipline and exemplary notebooks.',
    updatedBy: 'Maulana Zubair Alam',
    updatedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 2 },
    categories: [
      { label: 'Quran Reading (Nazira & Tajweed)', score: 95, remarks: 'Excellent' },
      { label: 'Hifz-ul-Quran Memorization', score: 92, remarks: 'Selected Surahs' },
      { label: 'Islamic Studies (Fiqh & Seerah)', score: 96, remarks: 'Topper' },
      { label: 'Arabic Language & Grammar', score: 93, remarks: 'Book 1 done' },
      { label: 'Akhlaq, Adab & Daily Discipline', score: 96, remarks: 'Model student' }
    ]
  }
];

// Generate 10 days of realistic attendance in current month for all 14 active students
export const DEMO_ATTENDANCE = (() => {
  const recs = [];
  const activeStudents = DEMO_STUDENTS.filter((s) => s.status === 'Active');
  const days = ['01', '02', '03', '04', '05', '07', '08', '09', '10', '11'];
  activeStudents.forEach((s, sIdx) => {
    days.forEach((d, dIdx) => {
      const dateStr = `${currentMonth}-${d}`;
      let status = 'Present';
      if ((sIdx + dIdx) % 13 === 0) status = 'Absent';
      else if ((sIdx + dIdx) % 17 === 0) status = 'Leave';
      recs.push({
        id: `${s.studentId}_${dateStr}`,
        studentId: s.studentId,
        studentName: s.studentName,
        program: s.program,
        date: dateStr,
        month: currentMonth,
        status,
        remarks: status === 'Leave' ? 'Family permission granted' : ''
      });
    });
  });
  return recs;
})();

export const DEMO_EXAMS = [
  {
    id: 'demo-exam-1',
    title: 'Half-Yearly Assessment 2026',
    academicYear: '2026',
    program: 'All Programs',
    examDate: `${currentMonth}-05`,
    isPublished: true,
    subjects: [
      { name: 'Quran Nazira / Hifz', maxMarks: 100 },
      { name: 'Tajweed & Makharij', maxMarks: 100 },
      { name: 'Islamic Studies (Fiqh & Seerah)', maxMarks: 100 },
      { name: 'Arabic Language', maxMarks: 100 }
    ]
  },
  {
    id: 'demo-exam-2',
    title: 'Quarterly Tajweed & Akhlaq Evaluation',
    academicYear: '2026',
    program: 'Nazira Quran & Tajweed',
    examDate: '2026-03-18',
    isPublished: true,
    subjects: [
      { name: 'Noorani Qaida / Nazira', maxMarks: 100 },
      { name: 'Masnoon Duas', maxMarks: 50 },
      { name: 'Akhlaq & Discipline', maxMarks: 50 }
    ]
  }
];

export const DEMO_EXAM_RESULTS = [
  {
    id: 'demo-exam-1_MSMQ-2026-0001',
    examId: 'demo-exam-1',
    examTitle: 'Half-Yearly Assessment 2026',
    studentId: 'MSMQ-2026-0001',
    studentName: 'Zaid Abdul Rahman Shaikh',
    program: 'Hifz-ul-Quran',
    marks: [
      { subject: 'Quran Nazira / Hifz', obtained: 95, maxMarks: 100 },
      { subject: 'Tajweed & Makharij', obtained: 92, maxMarks: 100 },
      { subject: 'Islamic Studies (Fiqh & Seerah)', obtained: 89, maxMarks: 100 },
      { subject: 'Arabic Language', obtained: 87, maxMarks: 100 }
    ],
    totalObtained: 363,
    totalMax: 400,
    percentage: '90.8',
    grade: 'A+ (Mumtaz)',
    remarks: 'Excellent memorization and exemplary discipline.',
    isPublished: true,
    publishedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 3 }
  },
  {
    id: 'demo-exam-1_MSMQ-2026-0002',
    examId: 'demo-exam-1',
    examTitle: 'Half-Yearly Assessment 2026',
    studentId: 'MSMQ-2026-0002',
    studentName: 'Hamza Abdul Rahman Shaikh',
    program: 'Nazira Quran & Tajweed',
    marks: [
      { subject: 'Quran Nazira / Hifz', obtained: 86, maxMarks: 100 },
      { subject: 'Tajweed & Makharij', obtained: 84, maxMarks: 100 },
      { subject: 'Islamic Studies (Fiqh & Seerah)', obtained: 88, maxMarks: 100 },
      { subject: 'Arabic Language', obtained: 80, maxMarks: 100 }
    ],
    totalObtained: 338,
    totalMax: 400,
    percentage: '84.5',
    grade: 'A (Jayyid Jiddan)',
    remarks: 'Strong progress in Nazira fluency.',
    isPublished: true,
    publishedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 3 }
  },
  {
    id: 'demo-exam-1_MSMQ-2026-0003',
    examId: 'demo-exam-1',
    examTitle: 'Half-Yearly Assessment 2026',
    studentId: 'MSMQ-2026-0003',
    studentName: 'Huzaifa Yusuf Ansari',
    program: 'Alimiyat (Dars-e-Nizami)',
    marks: [
      { subject: 'Quran Nazira / Hifz', obtained: 91, maxMarks: 100 },
      { subject: 'Tajweed & Makharij', obtained: 90, maxMarks: 100 },
      { subject: 'Islamic Studies (Fiqh & Seerah)', obtained: 94, maxMarks: 100 },
      { subject: 'Arabic Language', obtained: 95, maxMarks: 100 }
    ],
    totalObtained: 370,
    totalMax: 400,
    percentage: '92.5',
    grade: 'A+ (Mumtaz)',
    remarks: 'Distinction in Arabic Nahw & Fiqh.',
    isPublished: true,
    publishedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 3 }
  },
  {
    id: 'demo-exam-1_MSMQ-2026-0004',
    examId: 'demo-exam-1',
    examTitle: 'Half-Yearly Assessment 2026',
    studentId: 'MSMQ-2026-0004',
    studentName: 'Bilal Imran Qureshi',
    program: 'Hifz-ul-Quran',
    marks: [
      { subject: 'Quran Nazira / Hifz', obtained: 89, maxMarks: 100 },
      { subject: 'Tajweed & Makharij', obtained: 91, maxMarks: 100 },
      { subject: 'Islamic Studies (Fiqh & Seerah)', obtained: 84, maxMarks: 100 },
      { subject: 'Arabic Language', obtained: 82, maxMarks: 100 }
    ],
    totalObtained: 346,
    totalMax: 400,
    percentage: '86.5',
    grade: 'A (Jayyid Jiddan)',
    remarks: 'Very good Tajweed precision.',
    isPublished: true,
    publishedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 3 }
  },
  {
    id: 'demo-exam-1_MSMQ-2026-0005',
    examId: 'demo-exam-1',
    examTitle: 'Half-Yearly Assessment 2026',
    studentId: 'MSMQ-2026-0005',
    studentName: 'Ayesha Imran Qureshi',
    program: 'Arabic & Islamic Studies',
    marks: [
      { subject: 'Quran Nazira / Hifz', obtained: 95, maxMarks: 100 },
      { subject: 'Tajweed & Makharij', obtained: 94, maxMarks: 100 },
      { subject: 'Islamic Studies (Fiqh & Seerah)', obtained: 97, maxMarks: 100 },
      { subject: 'Arabic Language', obtained: 93, maxMarks: 100 }
    ],
    totalObtained: 379,
    totalMax: 400,
    percentage: '94.8',
    grade: 'A+ (Mumtaz)',
    remarks: 'Class First — Keep up the dedication!',
    isPublished: true,
    publishedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 3 }
  }
];

export const DEMO_VIDEOS = [
  {
    id: 'demo-vid-1',
    title: 'Surah Al-Isra Sabq Recitation Review — Zaid Shaikh',
    description: 'Teacher-recorded private recitation review highlighting Makharij accuracy and smooth Murajaah pace.',
    videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    youtubeId: 'aqz-KE-bpKQ',
    thumbnailUrl: makeSvgCard('Hifz Progress Video', 'Zaid Shaikh • Para 15 Recitation Check', '#07583D'),
    targetType: 'student',
    studentId: 'MSMQ-2026-0001',
    allowedStudentIds: ['MSMQ-2026-0001'],
    publishedDate: `${currentMonth}-10`,
    isPublished: true
  },
  {
    id: 'demo-vid-2',
    title: 'Makharij-ul-Huroof Revision Lesson (Nazira Batch)',
    description: 'Practice lesson by Qari Rizwan Ahmad Nadwi for parents to assist daily home Tajweed revision.',
    videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    youtubeId: 'aqz-KE-bpKQ',
    thumbnailUrl: makeSvgCard('Tajweed Revision Lesson', 'Nazira Quran & Tajweed Class', '#101F43'),
    targetType: 'program',
    program: 'Nazira Quran & Tajweed',
    allowedStudentIds: ['MSMQ-2026-0002', 'MSMQ-2026-0006', 'MSMQ-2026-0009', 'MSMQ-2026-0012'],
    publishedDate: `${currentMonth}-08`,
    isPublished: true
  },
  {
    id: 'demo-vid-3',
    title: 'Parent Orientation: Supporting Daily Manzil at Home',
    description: 'Guidelines from the Principal on establishing calm, consistent Quran revision routines at home.',
    videoUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    youtubeId: 'aqz-KE-bpKQ',
    thumbnailUrl: makeSvgCard('Parent Orientation', 'All Registered Parents • Tarbiyah Guide', '#043E2B'),
    targetType: 'all_parents',
    allowedStudentIds: [],
    publishedDate: `${currentMonth}-04`,
    isPublished: true
  }
];

export const DEMO_ANNOUNCEMENTS = [
  {
    id: 'demo-ann-1',
    title: 'Admissions Open for Academic Session 2026–2027',
    category: 'Admission',
    content:
      'Online admission applications are now open for Nazira Quran, Hifz-ul-Quran, Alimiyat, and Arabic Studies. Submit documents online and download your Application Form PDF.',
    audience: 'all',
    eventDate: '2026-12-30',
    isPinned: true,
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 1 }
  },
  {
    id: 'demo-ann-2',
    title: 'Half-Yearly Report Cards Published in Parent Portal',
    category: 'Exam',
    content:
      'Parents can now log into the Parent Dashboard to view subject-wise marks, Quran/Hifz remarks, and download official PDF report cards.',
    audience: 'parents',
    eventDate: `${currentMonth}-15`,
    isPinned: true,
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 2 }
  },
  {
    id: 'demo-ann-3',
    title: 'Monthly Parent–Teacher Tarbiyah Meeting (PTM)',
    category: 'Event',
    content:
      'All parents are cordially invited this Saturday between 9:30 AM and 12:30 PM to review Hifz & academic progress with respective Asatizah.',
    audience: 'all',
    eventDate: `${currentMonth}-22`,
    isPinned: false,
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 4 }
  },
  {
    id: 'demo-ann-4',
    title: 'Friday Timetable & Winter Morning Assembly Update',
    category: 'Notice',
    content:
      'Morning Quran circles commence promptly at 7:30 AM. Students should arrive in clean white uniform with Miswak and assigned Sabq books.',
    audience: 'all',
    eventDate: `${currentMonth}-12`,
    isPinned: false,
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 6 }
  }
];

export const DEMO_GALLERY = [
  {
    id: 'demo-gal-1',
    type: 'photo',
    title: 'Main Darul Quran & Hifz Halqa Hall',
    caption: 'Calm, disciplined Quran memorization circles under experienced Huffaz.',
    category: 'Campus',
    url: makeSvgCard('Darul Quran & Hifz Hall', 'Morning Sabq & Murajaah Circles', '#07583D')
  },
  {
    id: 'demo-gal-2',
    type: 'photo',
    title: 'Islamic Library & Alimiyat Study Wing',
    caption: 'Classical Tafsir, Hadith, Fiqh, and Arabic literature reference collection.',
    category: 'Facilities',
    url: makeSvgCard('Islamic Reference Library', 'Classical Texts of Tafsir, Hadith & Fiqh', '#101F43')
  },
  {
    id: 'demo-gal-3',
    type: 'photo',
    title: 'Annual Jalsa-e-Dastarbandi & Awards',
    caption: 'Honoring Farigh Huffaz and top scholars with certificates and encouragement.',
    category: 'Events',
    url: makeSvgCard('Jalsa & Award Ceremony', 'Celebrating Farigh Scholars & Huffaz', '#043E2B')
  },
  {
    id: 'demo-gal-4',
    type: 'photo',
    title: 'Tajweed & Arabic Calligraphy Workshop',
    caption: 'Weekly student workshops focusing on Makharij precision and neat Arabic script.',
    category: 'Classes',
    url: makeSvgCard('Tajweed & Arabic Workshop', 'Guided Practice with Asatizah', '#1B3166')
  }
];

export const DEMO_DOCUMENTS = [
  {
    id: 'demo-doc-1',
    studentId: 'MSMQ-2026-0001',
    title: 'Official Bonafide Certificate — 2026',
    category: 'Bonafide Certificate',
    fileUrl: '#demo-document',
    authorizedForParent: true,
    uploadedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 5 }
  },
  {
    id: 'demo-doc-2',
    studentId: 'MSMQ-2026-0001',
    title: 'Admission Confirmation & ID Card Slip',
    category: 'Admission Confirmation',
    fileUrl: '#demo-document',
    authorizedForParent: true,
    uploadedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 12 }
  },
  {
    id: 'demo-doc-3',
    studentId: 'MSMQ-2026-0003',
    title: 'Alimiyat Enrollment Verification Letter',
    category: 'Bonafide Certificate',
    fileUrl: '#demo-document',
    authorizedForParent: true,
    uploadedAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 7 }
  }
];

export const DEMO_MESSAGES = [
  {
    id: 'demo-msg-1',
    name: 'Irshad Ahmad Shaikh',
    phone: '+91 98234 12001',
    email: 'irshad@example.com',
    subject: 'Admission Enquiry for Hifz Batch',
    message: 'Assalamu Alaikum, please share hostel/day-scholar timings for 10-year-old student.',
    status: 'Unread',
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 3600 * 4 }
  },
  {
    id: 'demo-msg-2',
    name: 'Haji Abdul Rahman Shaikh',
    phone: '+91 98231 44001',
    email: 'abdulrahman.parent@demo-msmq.org',
    subject: 'Parent Enquiry (MSMQ-2026-0001): Weekend Revision Schedule',
    message: 'JazakAllah Khair for the Para 15 progress update. Will Saturday PTM begin at 9:30 AM?',
    status: 'Replied',
    createdAt: { seconds: Math.floor(Date.now() / 1000) - 86400 * 2 }
  }
];

export const WHATSAPP_TEMPLATES = [
  {
    id: 'tpl-general',
    name: 'General Madrasa Announcement',
    templateName: 'madrasa_general_announcement',
    body: `Assalamu Alaikum,\n\nThis is an important announcement from Madrasa Al Shaikh Mahfooz Qasmi.\n\n[Announcement details]\n\nJazakAllah Khair.`
  },
  {
    id: 'tpl-ptm',
    name: 'Parent–Teacher Meeting (PTM)',
    templateName: 'madrasa_ptm_notice',
    body: `Assalamu Alaikum,\n\nThis is an important announcement from Madrasa Al Shaikh Mahfooz Qasmi.\n\nYou are warmly invited to the Monthly Parent–Teacher Meeting this Saturday from 9:30 AM to 12:30 PM to discuss your child's Quran/Hifz & academic progress.\n\nJazakAllah Khair.`
  },
  {
    id: 'tpl-exam',
    name: 'Examination & Results Notice',
    templateName: 'madrasa_exam_alert',
    body: `Assalamu Alaikum,\n\nThis is an important announcement from Madrasa Al Shaikh Mahfooz Qasmi.\n\nUpcoming assessment schedules and published report cards are now available inside your Parent Dashboard.\n\nJazakAllah Khair.`
  },
  {
    id: 'tpl-holiday',
    name: 'Holiday / Timing Update',
    templateName: 'madrasa_schedule_update',
    body: `Assalamu Alaikum,\n\nThis is an important announcement from Madrasa Al Shaikh Mahfooz Qasmi.\n\nPlease note that classes will remain closed tomorrow on account of the scheduled Madrasa holiday. Regular classes resume the following day at 7:30 AM.\n\nJazakAllah Khair.`
  }
];

export const DEMO_WHATSAPP_HISTORY = [
  {
    id: 'demo-wa-1',
    title: 'Half-Yearly Report Card Notification',
    targetSummary: 'All Opted-In Parents (4 recipients)',
    recipientCount: 4,
    mode: 'DEMO MODE (Preview / Individual Chat Links)',
    status: 'Demo Logged (No Cloud API Broadcast Sent)',
    message:
      'Assalamu Alaikum,\n\nThis is an important announcement from Madrasa Al Shaikh Mahfooz Qasmi.\n\nHalf-Yearly Examination results have been published in the Parent Dashboard.\n\nJazakAllah Khair.',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    recipients: [
      { name: 'Haji Abdul Rahman Shaikh', phone: '+91 98231 44001', deliveryStatus: 'Demo Preview' },
      { name: 'Mohd Yusuf Ansari', phone: '+91 98231 44002', deliveryStatus: 'Demo Preview' },
      { name: 'Imran Ahmad Qureshi', phone: '+91 98231 44003', deliveryStatus: 'Demo Preview' },
      { name: 'Salman Khan Pathan', phone: '+91 98231 44004', deliveryStatus: 'Demo Preview' }
    ]
  }
];

export const DEMO_SITE_CONTENT = {
  ...DEFAULT_SITE_CONTENT,
  contact: {
    ...DEFAULT_SITE_CONTENT.contact,
    addressLine1: 'Madrasa Al Shaikh Mahfooz Qasmi Campus, Nayapura',
    addressLine2: 'Malegaon, District Nashik, Maharashtra 423203, India',
    phone: '+91 98230 00202 (Demo Placeholder)',
    whatsapp: '+91 98230 00202',
    email: 'office@msmqmalegaon.org (Demo Placeholder)'
  }
};

export function createInitialDemoStore() {
  return {
    siteContent: DEMO_SITE_CONTENT,
    programs: [...DEMO_PROGRAMS],
    teachers: [...DEMO_TEACHERS],
    students: [...DEMO_STUDENTS],
    parents: [...DEMO_PARENTS],
    admissions: [...DEMO_ADMISSIONS],
    progress: [...DEMO_PROGRESS],
    attendance: [...DEMO_ATTENDANCE],
    exams: [...DEMO_EXAMS],
    examResults: [...DEMO_EXAM_RESULTS],
    videos: [...DEMO_VIDEOS],
    announcements: [...DEMO_ANNOUNCEMENTS],
    gallery: [...DEMO_GALLERY],
    documents: [...DEMO_DOCUMENTS],
    messages: [...DEMO_MESSAGES],
    whatsappHistory: [...DEMO_WHATSAPP_HISTORY]
  };
}
