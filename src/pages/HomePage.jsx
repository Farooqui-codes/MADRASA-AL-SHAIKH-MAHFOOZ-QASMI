import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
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
  BookOpen
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import FloatingActions from '../components/common/FloatingActions';
import MadrasaLogo from '../components/common/MadrasaLogo';
import {
  AnimatedCounter,
  RevealSection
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
import quranHallPhoto from '../assets/gallery-quran-hall.jpg';
import libraryPhoto from '../assets/gallery-library.jpg';
import studyPhoto from '../assets/gallery-study.jpg';
import './HomePage.css';

const PROGRAM_PHOTOS = [quranHallPhoto, studyPhoto, libraryPhoto, campusPhoto];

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
  const [showFullHistory, setShowFullHistory] = useState(false);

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

  const missionPillars = [
    {
      num: '01',
      title: 'Islamic Education',
      text: effectiveContent.about.vision
    },
    {
      num: '02',
      title: 'Quranic Learning',
      text: effectiveContent.about.methodology
    },
    {
      num: '03',
      title: 'Character Development',
      text: effectiveContent.about.values
    },
    {
      num: '04',
      title: 'Knowledge and Discipline',
      text: effectiveContent.about.philosophy
    }
  ];

  return (
    <div className="home-wrapper">
      <Navbar transparentOverHero />

      {/* =====================================================================
          SECTION 01 — HERO SECTION (Deep Emerald + Animated 8-Point Geometry)
          ===================================================================== */}
      <section id="hero" className="hero-section">
        <div className="hero-geo-layer" aria-hidden="true" />
        <div className="hero-bg-scrim" aria-hidden="true" />

        <div className="container hero-grid">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-bismillah arabic-text">
              {effectiveContent.hero.arabicBismillah}
            </div>
            <div className="hero-inst-label">
              ISLAMIC EDUCATIONAL INSTITUTION • MALEGAON, MAHARASHTRA
            </div>
            <h1 className="hero-title">{effectiveContent.institutionName}</h1>
            <p className="hero-tagline">“{effectiveContent.hero.tagline}”</p>
            <p className="hero-subtitle">{effectiveContent.hero.subtitle}</p>

            <div className="hero-cta-row">
              <a href="#about" className="btn btn-gold">
                Explore Our Institution <ArrowRight size={16} />
              </a>
              <a href="#contact" className="btn hero-outline-btn">
                Contact Us
              </a>
              <Link to="/admission" className="hero-text-link">
                Online Admission Form →
              </Link>
            </div>

            <div className="hero-meta-strip">
              <span>Malegaon, Maharashtra, India</span>
              <span>Established 2026 (1448 AH)</span>
              <span>Dedicated Parent & Student Portal</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="hero-arch-frame">
              <div className="hero-arch-inner">
                <MadrasaLogo size={215} />
                <div className="crest-caption">
                  <span className="arabic-text" style={{ color: '#D1B985', fontSize: '1.3rem' }}>
                    مَدْرَسَةُ الشَّيْخ مَحْفُوْظ الْقَاسِمِي
                  </span>
                  <span style={{ color: '#CEDAD4', fontSize: '0.75rem', letterSpacing: '0.12em' }}>
                    OFFICIAL INSTITUTIONAL SEAL
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Institutional Ledger Strip (Live/Demo Database Counts) */}
      <section className="stats-ledger-band" aria-label="Institutional Summary">
        <div className="container">
          <div className="stats-ledger-grid">
            <StatTile value={effectiveStats.enrolledStudents} label="Currently Enrolled Students" />
            <StatTile value={effectiveStats.farighStudents} label="Completed Studies (Farigh)" />
            <StatTile value={effectiveStats.totalTeachers} label="Dedicated Asatizah" />
            <StatTile
              value={effectiveStats.totalPrograms || effectivePrograms.length}
              label="Educational Programs"
            />
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 02 — ABOUT THE MADRASA (Two-Column Editorial Layout)
          ===================================================================== */}
      <section id="about" className="section-pad islamic-pattern-bg">
        <div className="container">
          <div className="about-editorial-grid">
            <RevealSection>
              <div className="about-image-composition">
                <div className="about-image-wrap">
                  <img
                    src={campusPhoto}
                    alt="Madrasa Al-Shaikh Mahfooz Qasmi Courtyard and Archways"
                    loading="lazy"
                  />
                </div>
                <div className="about-image-caption">
                  <MadrasaLogo size={54} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.18rem', fontWeight: 600 }}>
                      {effectiveContent.institutionName}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      Malegaon, Maharashtra • Founded 2026 (1448 AH)
                    </div>
                  </div>
                </div>
              </div>
            </RevealSection>

            <RevealSection delay={0.08}>
              <div className="section-kicker">About the Madrasa</div>
              <h2 className="section-title" style={{ textAlign: 'left' }}>
                Preserving Sacred Knowledge &amp; Noble Character
              </h2>
              <div className="gold-divider" style={{ margin: '0.9rem 0 1.25rem' }} />
              <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
                {effectiveContent.about.intro}
              </p>

              {showFullHistory && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ color: 'var(--text-secondary)', fontSize: '0.96rem' }}
                >
                  {effectiveContent.about.history}
                </motion.p>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'center', marginTop: '1.25rem' }}>
                <button
                  type="button"
                  className="about-read-more-btn"
                  onClick={() => setShowFullHistory((p) => !p)}
                >
                  {showFullHistory ? 'Show Less' : 'Read More About Our History'}
                  <ArrowRight size={15} />
                </button>
                <Link to="/admission" className="btn btn-primary btn-sm">
                  Apply for Admission
                </Link>
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 03 — OUR EDUCATIONAL MISSION
          ===================================================================== */}
      <section id="mission" className="section-pad mission-band">
        <div className="container">
          <RevealSection className="section-header">
            <div className="section-kicker">Educational Philosophy</div>
            <h2 className="section-title">Our Educational Mission</h2>
            <div className="gold-divider" />
            <p className="section-subtitle">
              Balancing authentic Quranic scholarship with moral refinement, academic clarity, and
              daily discipline.
            </p>
          </RevealSection>

          <div className="mission-grid">
            {missionPillars.map((m, idx) => (
              <RevealSection key={m.title} delay={idx * 0.06} className="mission-col">
                <span className="mission-num">{m.num}</span>
                <h3 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>{m.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 0 }}>
                  {m.text}
                </p>
              </RevealSection>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 04 — EDUCATIONAL PROGRAMS
          ===================================================================== */}
      <section id="programs" className="section-pad islamic-pattern-bg">
        <div className="container">
          <RevealSection className="section-header">
            <div className="section-kicker">Academic Prospectus</div>
            <h2 className="section-title">Educational Programs</h2>
            <div className="gold-divider" />
            <p className="section-subtitle">
              Structured Islamic and Quranic study tracks maintained by the Madrasa administration.
            </p>
          </RevealSection>

          {loadingSections && !usingDemoFallback ? (
            <div className="programs-grid">
              {[1, 2].map((i) => (
                <div key={i} className="card skeleton" style={{ height: '300px' }} />
              ))}
            </div>
          ) : effectivePrograms.length === 0 ? (
            <div className="card card-gold" style={{ textAlign: 'center', padding: '2.5rem' }}>
              <BookOpen size={32} color="#B69A62" style={{ margin: '0 auto 0.75rem' }} />
              <h3>Academic Prospectus Updated via Administration</h3>
              <p style={{ color: 'var(--text-secondary)', maxWidth: '540px', margin: '0 auto 1.25rem' }}>
                Verified programs added by the Madrasa administration will appear here. Prospective
                parents may still apply online below.
              </p>
              <Link to="/admission" className="btn btn-primary btn-sm">
                Open Online Admission Form
              </Link>
            </div>
          ) : (
            <div className="programs-grid">
              {effectivePrograms.map((prog, idx) => (
                <RevealSection key={prog.id} delay={idx * 0.05} className="program-editorial-card">
                  <div className="program-thumb">
                    <img
                      src={PROGRAM_PHOTOS[idx % PROGRAM_PHOTOS.length]}
                      alt={prog.title}
                      loading="lazy"
                    />
                  </div>
                  <div className="program-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
                      <span className="badge badge-gold">{prog.category || 'Program'}</span>
                      {prog.duration && (
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                          {prog.duration}
                        </span>
                      )}
                    </div>
                    {prog.arabicTitle && (
                      <div className="arabic-text" style={{ color: 'var(--emerald)', fontSize: '1.15rem', marginBottom: '0.2rem' }}>
                        {prog.arabicTitle}
                      </div>
                    )}
                    <h3 style={{ fontSize: '1.48rem', marginBottom: '0.45rem' }}>{prog.title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                      {prog.description}
                    </p>
                    {prog.eligibility && (
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                        <strong>Eligibility:</strong> {prog.eligibility}
                      </p>
                    )}
                    <Link
                      to={`/admission?program=${encodeURIComponent(prog.title)}`}
                      className="program-learn-link"
                    >
                      Learn More &amp; Apply <ArrowRight size={15} />
                    </Link>
                  </div>
                </RevealSection>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION 05 — WHY CHOOSE OUR MADRASA (Asymmetrical Deep Emerald Band)
          ===================================================================== */}
      <section
        id="admissions-info"
        className="section-pad emerald-section-band islamic-pattern-dark"
        style={{
          borderTop: '1px solid rgba(182, 154, 98, 0.4)',
          borderBottom: '1px solid rgba(182, 154, 98, 0.4)'
        }}
      >
        <div className="container">
          <div className="trust-asym-grid">
            <RevealSection>
              <div className="section-kicker" style={{ color: '#D1B985' }}>
                Institutional Trust
              </div>
              <h2 className="section-title" style={{ color: '#FFFFFF', textAlign: 'left' }}>
                Why Choose Madrasa Al-Shaikh Mahfooz Qasmi?
              </h2>
              <div className="gold-divider" style={{ margin: '0.9rem 0 1.25rem' }} />
              <p style={{ color: '#DDE5E1', fontSize: '0.98rem', marginBottom: '1.75rem' }}>
                Our institution prioritizes authentic scholarship, consistent supervision, moral
                tarbiyah, and transparent communication with parents.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                <Link to="/admission" className="btn btn-gold">
                  Apply for Admission
                </Link>
                <Link to="/parent/login" className="btn hero-outline-btn">
                  Parent Portal
                </Link>
              </div>
            </RevealSection>

            <RevealSection delay={0.08}>
              <div className="trust-item-list">
                {WHY_CHOOSE_ITEMS.map((item, idx) => (
                  <div key={item.title} className="trust-item-row">
                    <span className="trust-item-num">0{idx + 1}</span>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <h3 style={{ color: '#FFFFFF', fontSize: '1.3rem', marginBottom: '0.25rem' }}>
                          {item.title}
                        </h3>
                        <span className="arabic-text" style={{ color: '#D1B985', fontSize: '1.05rem' }}>
                          {item.arabicLabel}
                        </span>
                      </div>
                      <p style={{ color: '#CEDAD4', fontSize: '0.91rem', marginBottom: 0 }}>
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </RevealSection>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 06 — GALLERY / CAMPUS LIFE
          ===================================================================== */}
      <section id="gallery" className="section-pad gallery-band">
        <div className="container">
          <RevealSection className="section-header">
            <div className="section-kicker">Campus Life</div>
            <h2 className="section-title">Gallery &amp; Academic Atmosphere</h2>
            <div className="gold-divider" />
          </RevealSection>

          <div className="gallery-filter-bar">
            {['all', 'photo', 'video'].map((f) => (
              <button
                key={f}
                type="button"
                className={`btn btn-sm ${galleryFilter === f ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setGalleryFilter(f)}
              >
                {f === 'all' ? 'All Media' : f === 'photo' ? 'Photographs' : 'Videos'}
              </button>
            ))}
          </div>

          {filteredGallery.length === 0 ? (
            <div className="card card-gold" style={{ textAlign: 'center', padding: '2.5rem' }}>
              <ImageIcon size={32} color="#B69A62" style={{ margin: '0 auto 0.6rem' }} />
              <h4>Campus Photographs Managed by Administration</h4>
              <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
                Verified institutional photos and videos uploaded in the Admin Dashboard appear here.
              </p>
            </div>
          ) : (
            <div className="gallery-grid">
              {filteredGallery.map((item, idx) => (
                <RevealSection
                  key={item.id}
                  delay={idx * 0.04}
                  className="gallery-card"
                >
                  <div
                    onClick={() => setLightboxItem(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setLightboxItem(item)}
                    aria-label={`View ${item.title}`}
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
                      {item.type === 'video' && (
                        <div className="gallery-play-badge">
                          <PlayCircle size={42} color="#FFFFFF" />
                        </div>
                      )}
                    </div>
                    <div className="gallery-meta">
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--gold-dark)' }}>
                        {item.category || item.type}
                      </span>
                      <h4 style={{ margin: '0.2rem 0 0.15rem', fontSize: '1.16rem' }}>{item.title}</h4>
                      {item.caption && (
                        <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                          {item.caption}
                        </p>
                      )}
                    </div>
                  </div>
                </RevealSection>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION 07 — NEWS, EVENTS & UPDATES
          ===================================================================== */}
      <section id="announcements" className="section-pad islamic-pattern-bg">
        <div className="container">
          <RevealSection className="section-header">
            <div className="section-kicker">Circulars &amp; Notices</div>
            <h2 className="section-title">News, Events &amp; Updates</h2>
            <div className="gold-divider" />
          </RevealSection>

          {effectiveAnnouncements.length === 0 ? (
            <div className="card card-gold" style={{ textAlign: 'center', padding: '2.25rem' }}>
              <Calendar size={30} color="#B69A62" style={{ margin: '0 auto 0.6rem' }} />
              <h4>No Announcements Published Yet</h4>
              <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
                Verified institutional circulars, admission notices, and schedules will appear here.
              </p>
            </div>
          ) : (
            <div className="updates-grid">
              {effectiveAnnouncements.slice(0, 6).map((ann, idx) => (
                <RevealSection key={ann.id} delay={idx * 0.04} className="update-editorial-card">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      flexWrap: 'wrap',
                      marginBottom: '0.55rem'
                    }}
                  >
                    <span className="badge badge-gold">{ann.category || 'Notice'}</span>
                    <span
                      style={{
                        fontSize: '0.78rem',
                        color: 'var(--text-muted)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      {ann.isPinned && <Pin size={13} color="#B69A62" />}
                      {ann.eventDate || formatDate(ann.createdAt)}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.28rem', marginBottom: '0.35rem' }}>{ann.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 0 }}>
                    {ann.content}
                  </p>
                </RevealSection>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* =====================================================================
          SECTION 08 — CONTACT & FOOTER
          ===================================================================== */}
      <section id="contact" className="section-pad contact-band">
        <div className="container">
          <RevealSection className="section-header">
            <div className="section-kicker">Reach Our Campus</div>
            <h2 className="section-title">Contact &amp; Campus Location</h2>
            <div className="gold-divider" />
          </RevealSection>

          <div className="contact-grid">
            <RevealSection className="contact-info-col">
              <div className="card card-gold">
                <h3 style={{ fontSize: '1.48rem', marginBottom: '1rem' }}>
                  {effectiveContent.institutionName}
                </h3>
                <div className="contact-detail-list">
                  <div className="contact-detail-item">
                    <MapPin size={19} color="#B69A62" style={{ flexShrink: 0, marginTop: '2px' }} />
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
                    <Phone size={18} color="#B69A62" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong>Phone Number</strong>
                      <p>{effectiveContent.contact.phone}</p>
                    </div>
                  </div>
                  <div className="contact-detail-item">
                    <Mail size={18} color="#B69A62" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <strong>Official Email</strong>
                      <p>{effectiveContent.contact.email}</p>
                    </div>
                  </div>
                  <div className="contact-detail-item">
                    <Clock size={18} color="#B69A62" style={{ flexShrink: 0, marginTop: '2px' }} />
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
                    <MessageCircle size={17} /> Contact via WhatsApp
                  </a>
                )}
              </div>

              <div className="map-frame-card">
                <iframe
                  title="Madrasa Al-Shaikh Mahfooz Qasmi Location Map"
                  src={effectiveContent.contact.mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </RevealSection>

            <RevealSection delay={0.08} className="card card-gold">
              <h3 style={{ fontSize: '1.48rem', marginBottom: '0.4rem' }}>Send an Enquiry</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                For admissions, curriculum inquiries, or campus visits, please write to the Madrasa
                office below.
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
                  <button type="submit" className="btn btn-primary" disabled={submittingContact}>
                    <Send size={15} />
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
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.22 }}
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
                        borderRadius: '6px'
                      }}
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <video
                    src={lightboxItem.url}
                    controls
                    style={{ width: '100%', borderRadius: '6px' }}
                  />
                )
              ) : (
                <img
                  src={lightboxItem.url}
                  alt={lightboxItem.title}
                  style={{
                    width: '100%',
                    maxHeight: '72vh',
                    objectFit: 'contain',
                    borderRadius: '6px'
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
