import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  GraduationCap,
  Users,
  Award,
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
  Sparkles,
  ShieldCheck,
  Compass
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import FirebaseSetupBanner from '../components/common/FirebaseSetupBanner';
import MadrasaLogo from '../components/common/MadrasaLogo';
import { useToast } from '../contexts/ToastContext';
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
import './HomePage.css';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }
};

export default function HomePage() {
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

  const filteredGallery = gallery.filter((item) =>
    galleryFilter === 'all' ? true : item.type === galleryFilter
  );

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactForm.name.trim()) return toast.error('Please enter your full name.');
    if (!validatePhone(contactForm.phone)) return toast.error('Please enter a valid 10-digit phone number.');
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

  const whatsappDigits = (siteContent.contact?.whatsapp || '').replace(/[^0-9]/g, '');
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        'Assalamu Alaikum, I would like information regarding Madrasa Al Shaikh Mahfooz Qasmi, Malegaon.'
      )}`
    : null;

  return (
    <div className="home-wrapper">
      <FirebaseSetupBanner />
      <Navbar />

      {/* B. HERO SECTION */}
      <section id="hero" className="hero-section islamic-pattern-dark">
        <div className="hero-glow hero-glow-left" />
        <div className="hero-glow hero-glow-right" />

        <div className="container hero-grid">
          <motion.div
            className="hero-content"
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
          >
            <div className="hero-bismillah arabic-text">
              {siteContent.hero.arabicBismillah}
            </div>
            <div className="hero-badge">
              <Sparkles size={14} /> Malegaon, Maharashtra, India • Est. 2026
            </div>
            <h1 className="hero-title">{siteContent.institutionName}</h1>
            <p className="hero-tagline">“{siteContent.hero.tagline}”</p>
            <p className="hero-subtitle">{siteContent.hero.subtitle}</p>

            <div className="hero-cta-row">
              <Link to="/admission" className="btn btn-gold">
                <FilePlus2 size={18} />
                {siteContent.hero.primaryCta}
              </Link>
              <a href="#about" className="btn hero-outline-btn">
                {siteContent.hero.secondaryCta}
                <ArrowRight size={17} />
              </a>
            </div>

            <div className="hero-trust-strip">
              <span><ShieldCheck size={16} color="#C9A34E" /> Authentic Deeni Curriculum</span>
              <span><Compass size={16} color="#C9A34E" /> Disciplined Tarbiyah</span>
              <span><GraduationCap size={16} color="#C9A34E" /> Parent Progress Portal</span>
            </div>
          </motion.div>

          <motion.div
            className="hero-visual"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.12 }}
          >
            <div className="hero-mihrab-card">
              <div className="mihrab-arch-inner">
                <div className="logo-halo">
                  <MadrasaLogo size={210} />
                </div>
                <div className="mihrab-caption">
                  <span className="arabic-text" style={{ color: '#E2C77E', fontSize: '1.35rem' }}>
                    مَدْرَسَةُ الشَّيْخ مَحْفُوْظ الْقَاسِمِي
                  </span>
                  <span style={{ color: '#CBD5E1', fontSize: '0.84rem', letterSpacing: '0.06em' }}>
                    1448 AH • 2026 CE • MALEGAON
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* C. LIVE MADRASA STATISTICS (Strictly Dynamic from Firestore) */}
      <section className="stats-band">
        <div className="container">
          <div className="stats-bar-card">
            <StatTile
              icon={Users}
              value={stats.enrolledStudents}
              label="Currently Enrolled Students"
              accent="#07583D"
            />
            <StatTile
              icon={Award}
              value={stats.farighStudents}
              label="Completed Studies (Farigh)"
              accent="#C9A34E"
            />
            <StatTile
              icon={GraduationCap}
              value={stats.totalTeachers}
              label="Dedicated Teachers (Asatizah)"
              accent="#101F43"
            />
            <StatTile
              icon={BookOpen}
              value={stats.totalPrograms || programs.length}
              label="Educational Programs"
              accent="#07583D"
            />
          </div>
          <p className="stats-live-note">
            Live Institutional Counters — Synchronized directly with Madrasa Firestore Records
          </p>
        </div>
      </section>

      {/* D. ABOUT THE MADRASA */}
      <section id="about" className="section-pad islamic-pattern-bg">
        <div className="container">
          <motion.div
            className="section-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
          >
            <span className="section-kicker">About Our Institution</span>
            <h2 className="section-title">Preserving Sacred Knowledge & Noble Character</h2>
            <div className="gold-divider">
              <span style={{ color: '#C9A34E' }}>✦</span>
            </div>
            <p className="section-subtitle">{siteContent.about.intro}</p>
          </motion.div>

          <div className="about-grid">
            <motion.div
              className="card card-gold about-emblem-card"
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                <MadrasaLogo size={76} />
                <div>
                  <h3 style={{ marginBottom: '0.2rem', fontSize: '1.45rem' }}>
                    {siteContent.institutionName}
                  </h3>
                  <span className="badge badge-gold">Malegaon, Maharashtra • Est. 2026</span>
                </div>
              </div>
              <h4 style={{ fontSize: '1.15rem', color: 'var(--emerald)' }}>Institutional History</h4>
              <p style={{ color: 'var(--text-secondary)' }}>{siteContent.about.history}</p>

              <div className="about-pill-grid">
                <div className="about-subbox">
                  <h4>Our Vision</h4>
                  <p>{siteContent.about.vision}</p>
                </div>
                <div className="about-subbox">
                  <h4>Our Mission</h4>
                  <p>{siteContent.about.mission}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="about-pillars"
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
            >
              <div className="card card-hover">
                <h4 style={{ color: 'var(--navy)', fontSize: '1.2rem' }}>Educational Philosophy</h4>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 0 }}>
                  {siteContent.about.philosophy}
                </p>
              </div>
              <div className="card card-hover">
                <h4 style={{ color: 'var(--emerald)', fontSize: '1.2rem' }}>Core Islamic Values</h4>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 0 }}>
                  {siteContent.about.values}
                </p>
              </div>
              <div className="card card-hover">
                <h4 style={{ color: 'var(--gold-dark)', fontSize: '1.2rem' }}>Teaching Methodology</h4>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 0 }}>
                  {siteContent.about.methodology}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* E. EDUCATIONAL PROGRAMS */}
      <section id="programs" className="section-pad" style={{ background: 'var(--bg-subtle)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Academic & Deeni Departments</span>
            <h2 className="section-title">Educational Programs</h2>
            <div className="gold-divider">
              <span style={{ color: '#C9A34E' }}>✦</span>
            </div>
            <p className="section-subtitle">
              Structured courses managed directly by the Madrasa administration to guide students
              from foundational Nazira to advanced Islamic scholarship.
            </p>
          </div>

          {loadingSections ? (
            <div className="programs-grid">
              {[1, 2, 3].map((i) => (
                <div key={i} className="card skeleton" style={{ height: '220px' }} />
              ))}
            </div>
          ) : programs.length === 0 ? (
            <div className="card card-gold" style={{ textAlign: 'center', padding: '2.5rem' }}>
              <BookOpen size={36} color="#C9A34E" style={{ margin: '0 auto 0.75rem' }} />
              <h3>Programs Are Managed via Admin Dashboard</h3>
              <p style={{ color: 'var(--text-secondary)', maxWidth: '560px', margin: '0 auto 1.25rem' }}>
                No educational programs have been published to Firestore yet. Once the Madrasa
                administrator adds courses in the Admin Dashboard, they appear here automatically.
              </p>
              <Link to="/admission" className="btn btn-primary">
                Proceed to Online Admission Form
              </Link>
            </div>
          ) : (
            <div className="programs-grid">
              {programs.map((prog) => (
                <motion.div
                  key={prog.id}
                  className="card card-gold card-hover program-card"
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                >
                  <div className="program-card-top">
                    <span className="badge badge-gold">{prog.category || 'Program'}</span>
                    {prog.duration && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                        {prog.duration}
                      </span>
                    )}
                  </div>
                  {prog.arabicTitle && (
                    <div className="arabic-text" style={{ color: 'var(--emerald)', fontSize: '1.15rem', marginTop: '0.6rem' }}>
                      {prog.arabicTitle}
                    </div>
                  )}
                  <h3 style={{ fontSize: '1.45rem', marginTop: '0.25rem' }}>{prog.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    {prog.description}
                  </p>
                  {prog.eligibility && (
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.9rem' }}>
                      <strong>Eligibility:</strong> {prog.eligibility}
                    </p>
                  )}
                  {Array.isArray(prog.curriculumHighlights) && prog.curriculumHighlights.length > 0 && (
                    <ul className="program-highlights">
                      {prog.curriculumHighlights.slice(0, 4).map((h, i) => (
                        <li key={i}>
                          <CheckCircle2 size={14} color="#07583D" /> {h}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div style={{ marginTop: 'auto', paddingTop: '1rem' }}>
                    <Link
                      to={`/admission?program=${encodeURIComponent(prog.title)}`}
                      className="btn btn-primary btn-sm"
                      style={{ width: '100%' }}
                    >
                      Apply for {prog.title}
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* F. WHY CHOOSE OUR MADRASA + ADMISSION CALLOUT */}
      <section id="admissions-info" className="section-pad">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Tarbiyah & Excellence</span>
            <h2 className="section-title">Why Choose Our Madrasa?</h2>
            <div className="gold-divider">
              <span style={{ color: '#C9A34E' }}>✦</span>
            </div>
          </div>

          <div className="why-grid">
            {WHY_CHOOSE_ITEMS.map((item, idx) => (
              <motion.div
                key={item.title}
                className="card card-gold card-hover"
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                transition={{ delay: idx * 0.06 }}
              >
                <div className="arabic-text" style={{ color: 'var(--gold-dark)', fontSize: '1.25rem', marginBottom: '0.4rem' }}>
                  {item.arabicLabel}
                </div>
                <h3 style={{ fontSize: '1.3rem' }}>{item.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: 0 }}>
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>

          {/* Admission Banner */}
          <div className="admission-cta-banner islamic-pattern-dark">
            <div>
              <span className="badge badge-gold" style={{ marginBottom: '0.6rem' }}>
                Admissions Open • Academic Year 2026
              </span>
              <h3 style={{ color: '#FFFFFF', fontSize: '1.9rem', marginBottom: '0.4rem' }}>
                Begin Your Child’s Journey in Sacred & Academic Learning
              </h3>
              <p style={{ color: '#CBD5E1', marginBottom: 0, maxWidth: '640px' }}>
                Complete the online admission form, securely upload documents, preview your entry,
                and download or print the official application with your unique Application ID.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/admission" className="btn btn-gold">
                <FilePlus2 size={18} /> Apply Online Now
              </Link>
              <Link to="/parent/login" className="btn hero-outline-btn">
                Parent Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* G. GALLERY */}
      <section id="gallery" className="section-pad" style={{ background: 'var(--bg-subtle)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Campus & Activities</span>
            <h2 className="section-title">Photo & Video Gallery</h2>
            <div className="gold-divider">
              <span style={{ color: '#C9A34E' }}>✦</span>
            </div>
          </div>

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
            <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
              <ImageIcon size={34} color="#C9A34E" style={{ margin: '0 auto 0.6rem' }} />
              <h4>Gallery Media Managed by Administration</h4>
              <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
                Photos and educational event videos uploaded in the Admin Dashboard will appear here.
              </p>
            </div>
          ) : (
            <div className="gallery-grid">
              {filteredGallery.map((item) => (
                <div
                  key={item.id}
                  className="gallery-card card-gold"
                  onClick={() => setLightboxItem(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setLightboxItem(item)}
                >
                  <div className="gallery-thumb">
                    <img
                      src={item.type === 'video' ? item.thumbnailUrl || '/images/madrasa-logo.jpg' : item.url}
                      alt={item.title}
                      loading="lazy"
                    />
                    {item.type === 'video' && (
                      <div className="gallery-play-badge">
                        <PlayCircle size={40} color="#FFFFFF" />
                      </div>
                    )}
                  </div>
                  <div className="gallery-meta">
                    <span className="badge badge-gold">{item.category || item.type}</span>
                    <h4 style={{ margin: '0.35rem 0 0.15rem', fontSize: '1.08rem' }}>{item.title}</h4>
                    {item.caption && (
                      <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        {item.caption}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* H. LATEST ANNOUNCEMENTS */}
      <section id="announcements" className="section-pad">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Circulars & Events</span>
            <h2 className="section-title">Latest Announcements</h2>
            <div className="gold-divider">
              <span style={{ color: '#C9A34E' }}>✦</span>
            </div>
          </div>

          {announcements.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2.25rem' }}>
              <Calendar size={32} color="#C9A34E" style={{ margin: '0 auto 0.6rem' }} />
              <h4>No Public Announcements Posted Yet</h4>
              <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
                Important notices, admission dates, and examination circulars published by the Admin
                will be displayed here in real time.
              </p>
            </div>
          ) : (
            <div className="announcements-grid">
              {announcements.slice(0, 6).map((ann) => (
                <div key={ann.id} className="card card-gold card-hover">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                    <span className="badge badge-gold">{ann.category || 'Notice'}</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      {ann.isPinned && <Pin size={13} color="#C9A34E" />}
                      {ann.eventDate || formatDate(ann.createdAt)}
                    </span>
                  </div>
                  <h4 style={{ fontSize: '1.22rem' }}>{ann.title}</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 0 }}>
                    {ann.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* I. CONTACT SECTION */}
      <section id="contact" className="section-pad islamic-pattern-bg">
        <div className="container">
          <div className="section-header">
            <span className="section-kicker">Reach Our Campus</span>
            <h2 className="section-title">Contact & Campus Location</h2>
            <div className="gold-divider">
              <span style={{ color: '#C9A34E' }}>✦</span>
            </div>
          </div>

          <div className="contact-grid">
            <div className="contact-info-col">
              <div className="card card-gold">
                <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Madrasa Office Details</h3>
                <div className="contact-detail-list">
                  <div className="contact-detail-item">
                    <MapPin size={20} color="#C9A34E" />
                    <div>
                      <strong>Address</strong>
                      <p>
                        {siteContent.contact.addressLine1}
                        <br />
                        {siteContent.contact.addressLine2}
                      </p>
                    </div>
                  </div>
                  <div className="contact-detail-item">
                    <Phone size={20} color="#C9A34E" />
                    <div>
                      <strong>Phone Number</strong>
                      <p>{siteContent.contact.phone}</p>
                    </div>
                  </div>
                  <div className="contact-detail-item">
                    <Mail size={20} color="#C9A34E" />
                    <div>
                      <strong>Official Email</strong>
                      <p>{siteContent.contact.email}</p>
                    </div>
                  </div>
                  <div className="contact-detail-item">
                    <Clock size={20} color="#C9A34E" />
                    <div>
                      <strong>Office Hours</strong>
                      <p>{siteContent.contact.officeHours}</p>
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
                  src={siteContent.contact.mapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>

            <div className="card card-gold">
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
                  <button
                    type="submit"
                    className="btn btn-navy"
                    disabled={submittingContact}
                  >
                    <Send size={16} />
                    {submittingContact ? 'Sending Enquiry...' : 'Submit Enquiry'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      <Footer siteContent={siteContent} />

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div className="modal-backdrop" onClick={() => setLightboxItem(null)}>
          <div
            className="modal-panel modal-panel-lg"
            onClick={(e) => e.stopPropagation()}
            style={{ padding: '1.25rem' }}
          >
            <div className="modal-header">
              <div>
                <span className="badge badge-gold">{lightboxItem.category || lightboxItem.type}</span>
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
                <video src={lightboxItem.url} controls style={{ width: '100%', borderRadius: '10px' }} />
              )
            ) : (
              <img
                src={lightboxItem.url}
                alt={lightboxItem.title}
                style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain', borderRadius: '10px' }}
              />
            )}
            {lightboxItem.caption && (
              <p style={{ marginTop: '0.85rem', marginBottom: 0, color: 'var(--text-secondary)' }}>
                {lightboxItem.caption}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StatTile({ icon: Icon, value, label, accent }) {
  return (
    <div className="stat-tile">
      <div className="stat-tile-icon" style={{ background: `${accent}18`, color: accent }}>
        <Icon size={24} />
      </div>
      <div>
        <div className="stat-tile-value">{Number(value || 0).toLocaleString('en-IN')}</div>
        <div className="stat-tile-label">{label}</div>
      </div>
    </div>
  );
}
