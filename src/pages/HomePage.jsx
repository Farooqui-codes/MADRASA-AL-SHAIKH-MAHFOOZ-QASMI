import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Send,
  Calendar,
  Pin,
  Image as ImageIcon,
  PlayCircle,
  X,
  FilePlus2,
  ShieldCheck,
  Compass,
  GraduationCap,
  FlaskConical,
  BookOpen
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import FirebaseSetupBanner from '../components/common/FirebaseSetupBanner';
import FloatingActions from '../components/common/FloatingActions';
import MadrasaLogo from '../components/common/MadrasaLogo';
import {
  AnimatedCounter,
  RevealSection,
  StaggerContainer,
  StaggerItem
} from '../components/common/MotionPrimitives';
import { useToast } from '../contexts/ToastContext';
import { useDemo } from '../contexts/DemoContext';
import { isFirebaseConfigured } from '../firebase/config';
import {
  DEFAULT_SITE_CONTENT,
  DEFAULT_STATS,
  WHY_CHOOSE_ITEMS
} from '../constants/institutionalData';
import {
  subscribePublicStats,
  subscribeSiteContent,
  fetchPublicPrograms,
  fetchPublicAnnouncements,
  fetchPublicGallery,
  submitContactEnquiry
} from '../services/publicService';
import { formatDate } from '../utils/formatters';
import { validatePhone, validateEmail } from '../utils/validators';
import campusPhoto from '../assets/gallery-campus.jpg';
import studyPhoto from '../assets/gallery-study.jpg';
import './HomePage.css';

export default function HomePage() {
  const { demoStore, demoStats, demoEnabled } = useDemo();
  const [siteContent, setSiteContent] = useState(DEFAULT_SITE_CONTENT);
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [programs, setPrograms] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [galleryFilter, setGalleryFilter] = useState('all');
  const [lightboxItem, setLightboxItem] = useState(null);
  const [loadingSections, setLoadingSections] = useState(true);

  const [contactForm, setContactForm] = useState({
    name: '',
    phone: '',
    email: '',
    subject: 'Admission Enquiry',
    message: ''
  });
  const [submittingContact, setSubmittingContact] = useState(false);

  const toast = useToast();
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 72;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
      }, 220);
      return () => clearTimeout(timer);
    }
  }, [location.hash]);

  useEffect(() => {
    const unsubContent = subscribeSiteContent(setSiteContent);
    const unsubStats = subscribePublicStats(setStats);

    Promise.all([
      fetchPublicPrograms(),
      fetchPublicAnnouncements(),
      fetchPublicGallery()
    ])
      .then(([progs, anns, gal]) => {
        setPrograms(progs);
        setAnnouncements(anns);
        setGallery(gal);
      })
      .finally(() => setLoadingSections(false));

    return () => {
      unsubContent();
      unsubStats();
    };
  }, []);

  const usingDemoFallback = !isFirebaseConfigured && demoEnabled;
  const effectiveContent = usingDemoFallback ? demoStore.siteContent : siteContent;
  const effectiveStats = usingDemoFallback ? demoStats : stats;
  const effectivePrograms = usingDemoFallback && programs.length === 0 ? demoStore.programs : programs;
  const effectiveAnnouncements =
    usingDemoFallback && announcements.length === 0 ? demoStore.announcements : announcements;
  const effectiveGallery = usingDemoFallback && gallery.length === 0 ? demoStore.gallery : gallery;

  const filteredGallery = effectiveGallery.filter((item) =>
    galleryFilter === 'all' ? true : item.type === galleryFilter
  );

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactForm.name.trim()) return toast.error('Please enter your full name.');
    if (!validatePhone(contactForm.phone))
      return toast.error('Please enter a valid 10-digit phone number.');
    if (contactForm.email && !validateEmail(contactForm.email)) {
      return toast.error('Please enter a valid email address.');
    }
    if (contactForm.message.trim().length < 5) {
      return toast.error('Please write a brief message.');
    }

    setSubmittingContact(true);
    try {
      await submitContactEnquiry(contactForm);
      toast.success('JazakAllahu Khayran! Your message has been sent to the Madrasa office.');
      setContactForm({ name: '', phone: '', email: '', subject: 'Admission Enquiry', message: '' });
    } catch (err) {
      toast.error(err.message || 'Could not submit enquiry.');
    } finally {
      setSubmittingContact(false);
    }
  };

  const whatsappDigits = (effectiveContent.contact?.whatsapp || '').replace(/[^0-9]/g, '');
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        'Assalamu Alaikum, I would like information regarding Madrasa Al Shaikh Mahfooz Qasmi, Malegaon.'
      )}`
    : null;

  return (
    <div className="home-wrapper">
      <FirebaseSetupBanner />
      <Navbar transparentOverHero />

      {/* B. HERO SECTION — Architectural Campus Backdrop & Original Crest */}
      <section id="hero" className="hero-section">
        <div
          className="hero-bg-photo"
          style={{ backgroundImage: `url(${campusPhoto})` }}
          aria-hidden="true"
        />
        <div className="hero-bg-scrim" aria-hidden="true" />

        <div className="container hero-grid">
          <motion.div
            className="hero-content"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.09 } }
            }}
          >
            <motion.div className="hero-bismillah arabic-text" variants={heroItemVariants}>
              {effectiveContent.hero.arabicBismillah}
            </motion.div>

            <motion.div className="hero-location-line" variants={heroItemVariants}>
              Malegaon, Maharashtra, India • Est. 2026 (1448 AH)
            </motion.div>

            <motion.h1 className="hero-title" variants={heroItemVariants}>
              {effectiveContent.institutionName}
            </motion.h1>

            <motion.p className="hero-tagline" variants={heroItemVariants}>
              “{effectiveContent.hero.tagline}”
            </motion.p>

            <motion.p className="hero-subtitle" variants={heroItemVariants}>
              {effectiveContent.hero.subtitle}
            </motion.p>

            <motion.div className="hero-cta-row" variants={heroItemVariants}>
              <Link to="/admission" className="btn btn-gold">
                <FilePlus2 size={18} />
                {effectiveContent.hero.primaryCta}
              </Link>
              <a href="#about" className="btn hero-outline-btn">
                {effectiveContent.hero.secondaryCta}
                <ArrowRight size={17} />
              </a>
            </motion.div>

            <motion.div className="hero-trust-strip" variants={heroItemVariants}>
              <span>
                <ShieldCheck size={16} color="#C9A34E" /> Authentic Deeni Curriculum
              </span>
              <span>
                <Compass size={16} color="#C9A34E" /> Disciplined Tarbiyah
              </span>
              <span>
                <GraduationCap size={16} color="#C9A34E" /> Parent Progress Portal
              </span>
            </motion.div>
          </motion.div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-crest-frame">
              <div className="hero-crest-inner">
                <div className="logo-halo">
                  <MadrasaLogo size={220} />
                </div>
                <div className="crest-caption">
                  <span className="arabic-text" style={{ color: '#E5CA84', fontSize: '1.35rem' }}>
                    مَدْرَسَةُ الشَّيْخ مَحْفُوْظ الْقَاسِمِي
                  </span>
                  <span style={{ color: '#CBD5E1', fontSize: '0.78rem', letterSpacing: '0.1em' }}>
                    OFFICIAL INSTITUTIONAL SEAL • MALEGAON
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* C. INSTITUTIONAL STATISTICS LEDGER */}
      <section className="stats-band">
        <div className="container">
          <RevealSection>
            <div className="stats-bar-card">
              <StatTile value={effectiveStats.enrolledStudents} label="Currently Enrolled Students" />
              <StatTile value={effectiveStats.farighStudents} label="Completed Studies (Farigh)" />
              <StatTile value={effectiveStats.totalTeachers} label="Teachers (Asatizah)" />
              <StatTile
                value={effectiveStats.totalPrograms || effectivePrograms.length}
                label="Educational Programs"
              />
            </div>
          </RevealSection>
          <p className="stats-live-note">
            {usingDemoFallback ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                <FlaskConical size={13} color="#C9A34E" /> Demo Institutional Overview • Malegaon
                Campus (2026)
              </span>
            ) : (
              'Live Institutional Counters — Synchronized with Madrasa Database'
            )}
          </p>
        </div>
      </section>

      {/* D. ABOUT THE MADRASA — Archival Chronicle Layout */}
      <section id="about" className="section-pad islamic-pattern-bg">
        <div className="container">
          <RevealSection className="section-header">
            <div className="section-kicker">About the Institution</div>
            <h2 className="section-title">Preserving Sacred Knowledge & Noble Character</h2>
            <div className="gold-divider" />
            <p className="section-subtitle">{effectiveContent.about.intro}</p>
          </RevealSection>

          <div className="about-grid">
            <RevealSection>
              <div className="card card-gold">
                <div className="about-photo-frame">
                  <img
                    src={campusPhoto}
                    alt="Madrasa Al Shaikh Mahfooz Qasmi Architectural Courtyard"
                    loading="lazy"
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                  <MadrasaLogo size={68} />
                  <div style={{ minWidth: 0 }}>
                    <h3 style={{ marginBottom: '0.15rem', fontSize: '1.4rem' }}>
                      {effectiveContent.institutionName}
                    </h3>
                    <span className="badge badge-gold">Malegaon, Maharashtra • Est. 2026</span>
                  </div>
                </div>
                <h4 style={{ fontSize: '1.15rem', color: 'var(--emerald)' }}>Institutional History</h4>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 0 }}>
                  {effectiveContent.about.history}
                </p>
              </div>
            </RevealSection>

            <RevealSection delay={0.08}>
              <div className="mandate-list">
                <div className="mandate-row">
                  <h4>Our Vision</h4>
                  <p>{effectiveContent.about.vision}</p>
                </div>
                <div className="mandate-row">
                  <h4>Our Mission</h4>
                  <p>{effectiveContent.about.mission}</p>
                </div>
                <div className="mandate-row">
                  <h4>Educational Philosophy</h4>
                  <p>{effectiveContent.about.philosophy}</p>
                </div>
                <div className="mandate-row">
                  <h4>Core Islamic Values</h4>
                  <p>{effectiveContent.about.values}</p>
                </div>
                <div className="mandate-row">
                  <h4>Teaching Methodology</h4>
                  <p>{effectiveContent.about.methodology}</p>
                </div>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* E. EDUCATIONAL PROGRAMS */}
      <section
        id="programs"
        className="section-pad emerald-section-band islamic-pattern-dark"
        style={{
          borderTop: '2px solid rgba(201,163,78,0.45)',
          borderBottom: '2px solid rgba(201,163,78,0.45)'
        }}
      >
        <div className="container">
          <RevealSection className="section-header">
            <div className="section-kicker" style={{ color: '#E5CA84' }}>
              Academic & Deeni Prospectus
            </div>
            <h2 className="section-title" style={{ color: '#FFFFFF' }}>
              Educational Programs
            </h2>
            <div className="gold-divider" />
            <p className="section-subtitle" style={{ color: '#CBD5E1' }}>
              Structured courses guiding students from foundational Nazira Quran to Hifz-ul-Quran
              and classical Islamic scholarship.
            </p>
          </RevealSection>

          {loadingSections && !usingDemoFallback ? (
            <div className="programs-grid">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card skeleton" style={{ height: '240px' }} />
              ))}
            </div>
          ) : effectivePrograms.length === 0 ? (
            <div className="card card-gold" style={{ textAlign: 'center', padding: '2.5rem' }}>
              <BookOpen size={36} color="#C9A34E" style={{ margin: '0 auto 0.75rem' }} />
              <h3>Programs Are Managed via Admin Dashboard</h3>
              <p style={{ color: 'var(--text-secondary)', maxWidth: '560px', margin: '0 auto 1.25rem' }}>
                Add courses in the Admin Dashboard and they will appear here automatically.
              </p>
              <Link to="/admission" className="btn btn-primary">
                Proceed to Online Admission Form
              </Link>
            </div>
          ) : (
            <StaggerContainer className="programs-grid">
              {effectivePrograms.map((prog) => (
                <StaggerItem key={prog.id} className="program-dark-card">
                  <div className="program-card-top">
                    <span className="badge badge-gold" style={{ color: '#E5CA84' }}>
                      {prog.category || 'Program'}
                    </span>
                    {prog.duration && (
                      <span style={{ fontSize: '0.8rem', color: '#CBD5E1', fontWeight: 600 }}>
                        Duration: {prog.duration}
                      </span>
                    )}
                  </div>
                  {prog.arabicTitle && (
                    <div
                      className="arabic-text"
                      style={{ color: '#E5CA84', fontSize: '1.25rem', marginTop: '0.65rem' }}
                    >
                      {prog.arabicTitle}
                    </div>
                  )}
                  <h3 style={{ fontSize: '1.48rem', marginTop: '0.2rem', color: '#FFFFFF' }}>
                    {prog.title}
                  </h3>
                  <p style={{ color: '#CBD5E1', fontSize: '0.92rem' }}>{prog.description}</p>
                  {prog.eligibility && (
                    <p style={{ fontSize: '0.82rem', color: '#E5CA84', marginBottom: '0.9rem' }}>
                      <strong>Eligibility:</strong> {prog.eligibility}
                    </p>
                  )}
                  {Array.isArray(prog.curriculumHighlights) && prog.curriculumHighlights.length > 0 && (
                    <ul className="program-highlights" style={{ color: '#E2E8F0' }}>
                      {prog.curriculumHighlights.slice(0, 4).map((h, i) => (
                        <li key={i}>
                          <CheckCircle2 size={14} color="#E5CA84" /> <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div style={{ marginTop: 'auto', paddingTop: '1.15rem' }}>
                    <Link
                      to={`/admission?program=${encodeURIComponent(prog.title)}`}
                      className="btn btn-gold btn-sm"
                      style={{ width: '100%' }}
                    >
                      Apply for {prog.title}
                    </Link>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </section>

      {/* F. WHY CHOOSE OUR MADRASA — Numbered Editorial Pillars */}
      <section id="admissions-info" className="section-pad islamic-pattern-bg">
        <div className="container">
          <RevealSection className="section-header">
            <div className="section-kicker">Tarbiyah & Excellence</div>
            <h2 className="section-title">Why Choose Our Madrasa?</h2>
            <div className="gold-divider" />
          </RevealSection>

          <StaggerContainer className="why-grid">
            {WHY_CHOOSE_ITEMS.map((item, idx) => (
              <StaggerItem key={item.title} className="card card-gold card-hover pillar-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.55rem' }}>
                  <span className="pillar-index">0{idx + 1}</span>
                  <span className="arabic-text" style={{ color: 'var(--emerald)', fontSize: '1.18rem' }}>
                    {item.arabicLabel}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.28rem' }}>{item.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.91rem', marginBottom: 0 }}>
                  {item.description}
                </p>
              </StaggerItem>
            ))}
          </StaggerContainer>

          <RevealSection>
            <div className="admission-cta-banner">
              <div
                className="hero-bg-photo"
                style={{ backgroundImage: `url(${studyPhoto})`, opacity: 0.16 }}
                aria-hidden="true"
              />
              <div style={{ position: 'relative', zIndex: 2, minWidth: 0, flex: '1 1 320px' }}>
                <span className="badge badge-gold" style={{ color: '#E5CA84', marginBottom: '0.6rem' }}>
                  Admissions Open • Academic Year 2026
                </span>
                <h3 style={{ color: '#FFFFFF', fontSize: 'clamp(1.45rem, 2.8vw, 1.95rem)', marginBottom: '0.4rem' }}>
                  Begin Your Child’s Journey in Sacred & Academic Learning
                </h3>
                <p style={{ color: '#CBD5E1', marginBottom: 0, maxWidth: '640px' }}>
                  Complete the online admission form, securely upload documents, preview your entry,
                  and download or print the official application with your unique Application ID.
                </p>
              </div>
              <div style={{ position: 'relative', zIndex: 2, display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/admission" className="btn btn-gold">
                  <FilePlus2 size={18} /> Apply Online Now
                </Link>
                <Link to="/parent/login" className="btn hero-outline-btn">
                  Parent Portal
                </Link>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* G. CAMPUS & ACADEMIC GALLERY */}
      <section
        id="gallery"
        className="section-pad"
        style={{ background: 'var(--bg-subtle)', borderTop: '1px solid var(--border-gold)' }}
      >
        <div className="container">
          <RevealSection className="section-header">
            <div className="section-kicker">Campus & Classrooms</div>
            <h2 className="section-title">Photo & Video Gallery</h2>
            <div className="gold-divider" />
          </RevealSection>

          <div className="gallery-filter-bar">
            {['all', 'photo', 'video'].map((f) => (
              <button
                key={f}
                type="button"
                className={`btn btn-sm ${galleryFilter === f ? 'btn-navy' : 'btn-outline'}`}
                onClick={() => setGalleryFilter(f)}
              >
                {f === 'all' ? 'All Media' : f === 'photo' ? 'Photos' : 'Videos'}
              </button>
            ))}
          </div>

          {filteredGallery.length === 0 ? (
            <div className="card card-gold" style={{ textAlign: 'center', padding: '2.5rem' }}>
              <ImageIcon size={34} color="#C9A34E" style={{ margin: '0 auto 0.6rem' }} />
              <h4>Gallery Media Managed by Administration</h4>
              <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
                Photos and educational event videos uploaded in the Admin Dashboard will appear here.
              </p>
            </div>
          ) : (
            <StaggerContainer className="gallery-grid">
              {filteredGallery.map((item) => (
                <StaggerItem
                  key={item.id}
                  className="gallery-card card-gold"
                  onClick={() => setLightboxItem(item)}
                >
                  <div className="gallery-thumb">
                    <img
                      src={
                        item.type === 'video'
                          ? item.thumbnailUrl || '/images/madrasa-logo.png'
                          : item.url
                      }
                      alt={item.title}
                      loading="lazy"
                    />
                    <div className="gallery-overlay">
                      <span className="badge badge-gold" style={{ color: '#E5CA84' }}>
                        {item.type === 'video' ? 'Watch Video' : 'View Photo'}
                      </span>
                    </div>
                    {item.type === 'video' && (
                      <div className="gallery-play-badge">
                        <PlayCircle size={42} color="#FFFFFF" />
                      </div>
                    )}
                  </div>
                  <div className="gallery-meta">
                    <span className="badge badge-gold">{item.category || item.type}</span>
                    <h4 style={{ margin: '0.35rem 0 0.15rem', fontSize: '1.12rem' }}>{item.title}</h4>
                    {item.caption && (
                      <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                        {item.caption}
                      </p>
                    )}
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </section>

      {/* H. LATEST ANNOUNCEMENTS */}
      <section
        id="announcements"
        className="section-pad navy-section-band islamic-pattern-dark"
        style={{
          borderTop: '2px solid rgba(201,163,78,0.45)',
          borderBottom: '2px solid rgba(201,163,78,0.45)'
        }}
      >
        <div className="container">
          <RevealSection className="section-header">
            <div className="section-kicker" style={{ color: '#E5CA84' }}>
              Circulars & Events
            </div>
            <h2 className="section-title" style={{ color: '#FFFFFF' }}>
              Latest Announcements
            </h2>
            <div className="gold-divider" />
          </RevealSection>

          {effectiveAnnouncements.length === 0 ? (
            <div className="card card-gold" style={{ textAlign: 'center', padding: '2.25rem' }}>
              <Calendar size={32} color="#C9A34E" style={{ margin: '0 auto 0.6rem' }} />
              <h4>No Public Announcements Posted Yet</h4>
              <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
                Important notices, admission dates, and examination circulars will appear here.
              </p>
            </div>
          ) : (
            <StaggerContainer className="announcements-grid">
              {effectiveAnnouncements.slice(0, 6).map((ann) => (
                <StaggerItem key={ann.id} className="program-dark-card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      flexWrap: 'wrap',
                      marginBottom: '0.6rem'
                    }}
                  >
                    <span className="badge badge-gold" style={{ color: '#E5CA84' }}>
                      {ann.category || 'Notice'}
                    </span>
                    <span
                      style={{
                        fontSize: '0.78rem',
                        color: '#CBD5E1',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      {ann.isPinned && <Pin size={13} color="#C9A34E" />}
                      {ann.eventDate || formatDate(ann.createdAt)}
                    </span>
                  </div>
                  <h4 style={{ fontSize: '1.25rem', color: '#FFFFFF' }}>{ann.title}</h4>
                  <p style={{ color: '#CBD5E1', fontSize: '0.9rem', marginBottom: 0 }}>
                    {ann.content}
                  </p>
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </section>

      {/* I. CONTACT SECTION */}
      <section id="contact" className="section-pad islamic-pattern-bg">
        <div className="container">
          <RevealSection className="section-header">
            <div className="section-kicker">Reach Our Campus</div>
            <h2 className="section-title">Contact & Campus Location</h2>
            <div className="gold-divider" />
          </RevealSection>

          <div className="contact-grid">
            <RevealSection className="contact-info-col">
              <div className="card card-gold card-hover">
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Madrasa Office Details</h3>
                <div className="contact-detail-list">
                  <div className="contact-detail-item">
                    <MapPin size={20} color="#C9A34E" style={{ flexShrink: 0 }} />
                    <div>
                      <strong>Address</strong>
                      <p>
                        {effectiveContent.contact.addressLine1}
                        <br />
                        {effectiveContent.contact.addressLine2}
                      </p>
                    </div>
                  </div>
                  <div className="contact-detail-item">
                    <Phone size={20} color="#C9A34E" style={{ flexShrink: 0 }} />
                    <div>
                      <strong>Phone Number</strong>
                      <p>{effectiveContent.contact.phone}</p>
                    </div>
                  </div>
                  <div className="contact-detail-item">
                    <Mail size={20} color="#C9A34E" style={{ flexShrink: 0 }} />
                    <div>
                      <strong>Official Email</strong>
                      <p>{effectiveContent.contact.email}</p>
                    </div>
                  </div>
                  <div className="contact-detail-item">
                    <Clock size={20} color="#C9A34E" style={{ flexShrink: 0 }} />
                    <div>
                      <strong>Office Hours</strong>
                      <p>{effectiveContent.contact.officeHours}</p>
                    </div>
                  </div>
                </div>

                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '1.25rem' }}
                  >
                    <MessageCircle size={18} /> Contact via WhatsApp
                  </a>
                )}
              </div>

              <div className="map-frame-card card-gold">
                <iframe
                  title="Madrasa Al Shaikh Mahfooz Qasmi Location Map"
                  src={effectiveContent.contact.mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </RevealSection>

            <RevealSection delay={0.08} className="card card-gold">
              <h3 style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>Send an Enquiry</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                Have a question about admissions, curriculum, or visiting the Madrasa? Write to us
                directly.
              </p>

              <form onSubmit={handleContactSubmit} className="form-grid">
                <div className="form-group">
                  <label className="form-label">
                    Your Name <span className="req">*</span>
                  </label>
                  <input
                    className="form-control"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder="Full Name"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">
                    Mobile Number <span className="req">*</span>
                  </label>
                  <input
                    className="form-control"
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                    placeholder="+91 98XXXXXXXX"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address (Optional)</label>
                  <input
                    type="email"
                    className="form-control"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder="name@example.com"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Subject</label>
                  <select
                    className="form-control"
                    value={contactForm.subject}
                    onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                  >
                    <option value="Admission Enquiry">Admission Enquiry</option>
                    <option value="Parent Support">Parent Portal Support</option>
                    <option value="Campus Visit">Campus Visit Request</option>
                    <option value="General Enquiry">General Enquiry</option>
                  </select>
                </div>
                <div className="form-group full-width">
                  <label className="form-label">
                    Message <span className="req">*</span>
                  </label>
                  <textarea
                    rows={5}
                    className="form-control"
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder="Write your question or message..."
                    required
                  />
                </div>
                <div className="form-group full-width">
                  <button type="submit" className="btn btn-navy" disabled={submittingContact}>
                    <Send size={16} />
                    {submittingContact ? 'Sending Enquiry...' : 'Submit Enquiry'}
                  </button>
                </div>
              </form>
            </RevealSection>
          </div>
        </div>
      </section>

      <Footer siteContent={effectiveContent} />
      <FloatingActions whatsappNumber={effectiveContent.contact?.whatsapp} />

      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
          >
            <motion.div
              className="modal-panel modal-panel-lg"
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.24 }}
              onClick={(e) => e.stopPropagation()}
              style={{ padding: '1.25rem' }}
            >
              <div className="modal-header">
                <div>
                  <span className="badge badge-gold">
                    {lightboxItem.category || lightboxItem.type}
                  </span>
                  <h3 style={{ margin: '0.25rem 0 0' }}>{lightboxItem.title}</h3>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setLightboxItem(null)}
                >
                  <X size={16} /> Close
                </button>
              </div>
              {lightboxItem.type === 'video' ? (
                lightboxItem.youtubeId ? (
                  <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
                    <iframe
                      src={`https://www.youtube.com/embed/${lightboxItem.youtubeId}`}
                      title={lightboxItem.title}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        border: 0,
                        borderRadius: '10px'
                      }}
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <video
                    src={lightboxItem.url}
                    controls
                    style={{ width: '100%', borderRadius: '10px' }}
                  />
                )
              ) : (
                <img
                  src={lightboxItem.url}
                  alt={lightboxItem.title}
                  style={{
                    width: '100%',
                    maxHeight: '70vh',
                    objectFit: 'contain',
                    borderRadius: '10px'
                  }}
                />
              )}
              {lightboxItem.caption && (
                <p style={{ marginTop: '0.85rem', marginBottom: 0, color: 'var(--text-secondary)' }}>
                  {lightboxItem.caption}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const heroItemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
  }
};

function StatTile({ value, label }) {
  return (
    <div className="stat-tile">
      <div className="stat-tile-value">
        <AnimatedCounter value={value} />
      </div>
      <div className="stat-tile-label">{label}</div>
    </div>
  );
}
