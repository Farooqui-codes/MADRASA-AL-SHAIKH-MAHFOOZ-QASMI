// Default institutional structure (editable via Admin Dashboard -> Website Content)
// Note: Live statistics are NEVER hardcoded here; they start at 0 and load dynamically from Firestore `siteStats/public`.

export const DEFAULT_SITE_CONTENT = {
  institutionName: 'Madrasa Al Shaikh Mahfooz Qasmi',
  shortName: 'MSMQ Malegaon',
  location: 'Malegaon, Maharashtra, India',
  establishedYear: '2026',
  hero: {
    tagline: 'Building Knowledge, Character and Faith for a Better Future.',
    arabicBismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    subtitle:
      'An Islamic educational institution in Malegaon dedicated to authentic Quranic sciences, Tarbiyah, disciplined scholarship, and holistic academic growth.',
    primaryCta: 'Apply for Admission',
    secondaryCta: 'Explore Our Madrasa'
  },
  about: {
    intro:
      'Madrasa Al Shaikh Mahfooz Qasmi is a dedicated centre of Islamic learning and character formation situated in Malegaon, Maharashtra. Established with the commitment to nurture confident, God-conscious scholars and responsible citizens, the Madrasa blends classical Islamic scholarship with structured modern educational discipline.',
    history:
      'Founded in Malegaon in 2026 (1448 AH), Madrasa Al Shaikh Mahfooz Qasmi began with a focused vision to provide accessible, authentic, and well-organized Islamic education for students across the region. Institutional milestones and historical records can be updated directly from the Admin Dashboard as the Madrasa grows.',
    vision:
      'To cultivate a generation rooted in the Quran and Sunnah, distinguished by noble character (Akhlaq), intellectual clarity, and beneficial service to society.',
    mission:
      'To deliver structured Tajweed, Hifz-ul-Quran, Islamic studies, Arabic language mastery, and foundational academic guidance within a serene, disciplined, and supportive learning environment.',
    philosophy:
      'True education harmonizes sacred knowledge (Ilm) with moral refinement (Tarbiyah). Every student is mentored individually according to their pace, aptitude, and spiritual growth.',
    values:
      'Sincerity (Ikhlas), Reverence for Knowledge (Adab), Academic Discipline, Punctuality, Brotherhood, and Compassionate Mentorship.',
    methodology:
      'Small-group Sabq and Murajaah circles, personalized daily revision logs, structured periodic assessments, parent-teacher progress briefings, and guided video revision support.'
  },
  contact: {
    addressLine1: 'Madrasa Al Shaikh Mahfooz Qasmi Campus',
    addressLine2: 'Malegaon, District Nashik, Maharashtra 423203, India',
    phone: '+91 00000 00000 (Update in Admin)',
    whatsapp: '+91 00000 00000',
    email: 'admissions@msmqmalegaon.org (Update in Admin)',
    officeHours: 'Saturday – Thursday: 8:00 AM to 5:00 PM',
    mapsEmbedUrl:
      'https://www.google.com/maps?q=Malegaon,Maharashtra,India&output=embed'
  },
  social: {
    youtube: '',
    facebook: '',
    instagram: ''
  }
};

export const DEFAULT_STATS = {
  enrolledStudents: 0,
  farighStudents: 0,
  totalTeachers: 0,
  totalPrograms: 0,
  lastSyncedAt: null
};

export const ADMISSION_STATUSES = [
  'Submitted',
  'Under Review',
  'Documents Required',
  'Approved',
  'Rejected'
];

export const STUDENT_STATUSES = [
  'Active',
  'Completed / Farigh',
  'Transferred',
  'Inactive'
];

export const ANNOUNCEMENT_CATEGORIES = [
  'Notice',
  'Admission',
  'Holiday',
  'Exam',
  'Event'
];

export const PROGRESS_CURRICULUM_DEFAULTS = [
  { key: 'quranReading', label: 'Quran Reading (Nazira & Tajweed)' },
  { key: 'hifzProgress', label: 'Hifz-ul-Quran Memorization' },
  { key: 'islamicStudies', label: 'Islamic Studies (Fiqh, Aqeedah & Seerah)' },
  { key: 'arabicLearning', label: 'Arabic Language & Grammar' },
  { key: 'akhlaqDiscipline', label: 'Akhlaq, Adab & Daily Discipline' }
];

export const WHY_CHOOSE_ITEMS = [
  {
    title: 'Authentic Quranic & Islamic Scholarship',
    description:
      'Structured Tajweed, Hifz, and classical Islamic curricula taught by qualified, dedicated Asatizah with personal attention.',
    arabicLabel: 'العلم النافع'
  },
  {
    title: 'Tarbiyah & Character Formation',
    description:
      'Daily emphasis on Sunnah manners, honesty, humility, cleanliness, and respect for parents, teachers, and elders.',
    arabicLabel: 'التربية والأخلاق'
  },
  {
    title: 'Disciplined Academic Environment',
    description:
      'Organized daily schedules, transparent attendance tracking, and periodic evaluations ensure steady student development.',
    arabicLabel: 'النظام والانضباط'
  },
  {
    title: 'Parent-Connected Progress Tracking',
    description:
      'Dedicated Parent Portal with verified student IDs, attendance logs, report cards, and curated revision videos.',
    arabicLabel: 'التواصل المستمر'
  }
];
