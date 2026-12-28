import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  User,
  TrendingUp,
  BookOpen,
  CalendarCheck2,
  Video,
  Award,
  Megaphone,
  FolderOpen,
  MessageCircle,
  Download,
  Printer,
  PlayCircle,
  Send,
  X
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import DashboardShell from '../components/layout/DashboardShell';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import PrintableReportCard from '../components/common/PrintableReportCard';
import { SkeletonCard } from '../components/common/LoadingScreen';
import { AnimatedCounter, AnimatedProgressBar } from '../components/common/MotionPrimitives';
import { useAuth } from '../contexts/AuthContext';
import { useDemo } from '../contexts/DemoContext';
import { useToast } from '../contexts/ToastContext';
import {
  fetchLinkedStudents,
  fetchStudentProgressForParent,
  fetchStudentAttendanceForParent,
  fetchStudentResultsForParent,
  fetchParentVideos,
  fetchParentAnnouncements,
  fetchAuthorizedStudentDocuments,
  submitParentEnquiry
} from '../services/parentService';
import { fetchSiteContentOnce } from '../services/publicService';
import { formatDate } from '../utils/formatters';
import { extractYouTubeId } from '../utils/validators';
import { downloadElementAsPdf } from '../utils/pdfGenerator';

export default function ParentDashboard() {
  const { profile, user } = useAuth();
  const { demoActive, currentDemoParent, demoStore } = useDemo();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [childrenList, setChildrenList] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState('');

  const [progress, setProgress] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [results, setResults] = useState([]);
  const [videos, setVideos] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [siteContent, setSiteContent] = useState(null);

  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [activeVideo, setActiveVideo] = useState(null);
  const [activeReport, setActiveReport] = useState(null);
  const reportRef = useRef(null);

  const [enquiry, setEnquiry] = useState({ subject: '', message: '' });
  const [sendingEnquiry, setSendingEnquiry] = useState(false);

  const activeParent = demoActive ? currentDemoParent : profile;
  const linkedIds = activeParent?.linkedStudentIds || [];

  // Load linked children & announcements (strictly isolated between Demo Mode and Production)
  useEffect(() => {
    setLoading(true);
    if (demoActive) {
      const kids = demoStore.students.filter((s) => linkedIds.includes(s.studentId));
      setChildrenList(kids);
      setAnnouncements(
        demoStore.announcements.filter((a) => ['parents', 'all'].includes(a.audience))
      );
      setSiteContent(demoStore.siteContent);
      setSelectedChildId(kids[0]?.studentId || '');
      setLoading(false);
      return;
    }

    Promise.all([
      fetchLinkedStudents(linkedIds),
      fetchParentAnnouncements(),
      fetchSiteContentOnce()
    ])
      .then(([kids, anns, content]) => {
        setChildrenList(kids);
        setAnnouncements(anns);
        setSiteContent(content);
        if (kids.length > 0 && !selectedChildId) {
          setSelectedChildId(kids[0].studentId);
        }
      })
      .catch((err) => toast.error(err.message || 'Could not load student data.'))
      .finally(() => setLoading(false));
  }, [demoActive, activeParent?.uid]);

  // Load selected child's records (never exposes another student's records)
  useEffect(() => {
    if (!selectedChildId) return;

    if (demoActive) {
      setProgress(demoStore.progress.filter((p) => p.studentId === selectedChildId));
      setAttendance(demoStore.attendance.filter((a) => a.studentId === selectedChildId));
      setResults(
        demoStore.examResults.filter((r) => r.studentId === selectedChildId && r.isPublished)
      );
      setVideos(
        demoStore.videos.filter(
          (v) =>
            v.isPublished &&
            (v.targetType === 'all_parents' ||
              (v.targetType === 'student' && v.studentId === selectedChildId) ||
              (v.targetType === 'program' &&
                (v.allowedStudentIds || []).includes(selectedChildId)))
        )
      );
      setDocuments(
        demoStore.documents.filter(
          (d) => d.studentId === selectedChildId && d.authorizedForParent
        )
      );
      return;
    }

    Promise.all([
      fetchStudentProgressForParent(selectedChildId),
      fetchStudentAttendanceForParent(selectedChildId),
      fetchStudentResultsForParent(selectedChildId),
      fetchParentVideos(selectedChildId, linkedIds),
      fetchAuthorizedStudentDocuments(selectedChildId)
    ])
      .then(([prog, att, res, vids, docs]) => {
        setProgress(prog);
        setAttendance(att);
        setResults(res);
        setVideos(vids);
        setDocuments(docs);
      })
      .catch((err) => toast.error(err.message || 'Error loading child details.'));
  }, [selectedChildId, demoActive, demoStore]);

  const currentChild = useMemo(
    () => childrenList.find((c) => c.studentId === selectedChildId) || null,
    [childrenList, selectedChildId]
  );

  const latestProgress = progress[0] || null;

  const attendanceStats = useMemo(() => {
    const monthRecs = attendance.filter((a) => !selectedMonth || a.month === selectedMonth);
    const present = monthRecs.filter((a) => a.status === 'Present').length;
    const absent = monthRecs.filter((a) => a.status === 'Absent').length;
    const leave = monthRecs.filter((a) => a.status === 'Leave').length;
    const total = monthRecs.length;
    const pct = total > 0 ? ((present / total) * 100).toFixed(1) : '0.0';

    const overallPresent = attendance.filter((a) => a.status === 'Present').length;
    const overallPct =
      attendance.length > 0 ? ((overallPresent / attendance.length) * 100).toFixed(1) : '0.0';

    return { monthRecs, present, absent, leave, total, pct, overallPct };
  }, [attendance, selectedMonth]);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: "My Child's Profile", icon: User },
    { id: 'academic', label: 'Academic Progress', icon: TrendingUp },
    { id: 'quran', label: 'Quran / Hifz Progress', icon: BookOpen },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck2 },
    { id: 'videos', label: 'Learning Videos', icon: Video, badge: videos.length },
    { id: 'reports', label: 'Report Cards', icon: Award },
    { id: 'announcements', label: 'Announcements', icon: Megaphone, badge: announcements.length },
    { id: 'documents', label: 'Documents', icon: FolderOpen },
    { id: 'contact', label: 'Contact Madrasa', icon: MessageCircle }
  ];

  const handleDownloadReportPdf = async () => {
    try {
      await downloadElementAsPdf(
        reportRef.current,
        `ReportCard-${currentChild?.studentId || 'Student'}.pdf`
      );
      toast.success('Report Card PDF downloaded.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSendEnquiry = async (e) => {
    e.preventDefault();
    if (!enquiry.subject.trim() || !enquiry.message.trim()) {
      return toast.error('Please enter both subject and message.');
    }
    if (demoActive) {
      toast.info('Demo Mode: Enquiry previewed (connect Firebase to deliver live messages).');
      setEnquiry({ subject: '', message: '' });
      return;
    }
    setSendingEnquiry(true);
    try {
      await submitParentEnquiry({
        parentName: activeParent?.name || 'Parent',
        phone: activeParent?.phone || '',
        email: activeParent?.email || user?.email || '',
        studentId: currentChild?.studentId || 'Unlinked',
        parentUid: user.uid,
        subject: enquiry.subject,
        message: enquiry.message
      });
      toast.success('Enquiry sent to your child’s teacher and Madrasa administration.');
      setEnquiry({ subject: '', message: '' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSendingEnquiry(false);
    }
  };

  const whatsappDigits = (siteContent?.contact?.whatsapp || '').replace(/[^0-9]/g, '');

  const childSelector =
    childrenList.length > 1 ? (
      <select
        className="form-control"
        style={{ width: 'min(220px, 44vw)', padding: '0.4rem 0.65rem', fontSize: '0.82rem' }}
        value={selectedChildId}
        onChange={(e) => setSelectedChildId(e.target.value)}
        aria-label="Switch Child"
      >
        {childrenList.map((c) => (
          <option key={c.studentId} value={c.studentId}>
            {c.studentName} ({c.studentId})
          </option>
        ))}
      </select>
    ) : null;

  const renderContent = () => {
    if (loading) {
      return (
        <div className="form-grid">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
        </div>
      );
    }

    if (childrenList.length === 0) {
      return (
        <EmptyState
          icon={User}
          title="No Student Linked to Your Parent Account Yet"
          description="Please contact Madrasa Al Shaikh Mahfooz Qasmi administration to link your child’s Student ID (e.g., MSMQ-2026-0001) to your parent account."
        />
      );
    }

    switch (activeTab) {
      case 'overview':
        return (
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            {/* Welcome Card */}
            <div
              className="card card-gold"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1.25rem',
                background: 'linear-gradient(135deg, #0B2923 0%, #123D32 100%)',
                color: '#FFFFFF'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
                {currentChild?.photoUrl ? (
                  <img
                    src={currentChild.photoUrl}
                    alt={currentChild.studentName}
                    style={{
                      width: 78,
                      height: 88,
                      borderRadius: '12px',
                      objectFit: 'cover',
                      border: '2px solid #C9A34E'
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: 78,
                      height: 88,
                      borderRadius: '12px',
                      background: 'rgba(201,163,78,0.2)',
                      border: '2px solid #C9A34E',
                      color: '#E5CA84',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.8rem',
                      fontWeight: 700,
                      fontFamily: 'var(--font-serif)'
                    }}
                  >
                    {currentChild?.studentName?.slice(0, 1)}
                  </div>
                )}
                <div>
                  <span className="badge badge-gold" style={{ color: '#E5CA84' }}>
                    {currentChild?.studentId}
                  </span>
                  <h2 style={{ margin: '0.35rem 0 0.2rem', fontSize: '1.7rem', color: '#FFFFFF' }}>
                    {currentChild?.studentName}
                  </h2>
                  <div style={{ color: '#CBD5E1', fontSize: '0.9rem' }}>
                    {currentChild?.program || 'Assigned Program'} •{' '}
                    <StatusBadge status={currentChild?.status} />
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', fontWeight: 700, color: '#E5CA84' }}>
                    <AnimatedCounter value={Math.round(Number(attendanceStats.overallPct))} suffix="%" />
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#CBD5E1' }}>Overall Attendance</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: '2rem', fontWeight: 700, color: '#6EE7B7' }}>
                    {latestProgress ? (
                      <AnimatedCounter value={latestProgress.academicPerformance || 0} suffix="%" />
                    ) : (
                      '—'
                    )}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#CBD5E1' }}>Academic Progress</div>
                </div>
              </div>
            </div>

            <div className="form-grid">
              <div className="card card-gold">
                <h3 style={{ marginBottom: '0.8rem' }}>Latest Progress Summary</h3>
                {!latestProgress ? (
                  <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                    Teacher progress updates will appear here once recorded.
                  </p>
                ) : (
                  <div style={{ display: 'grid', gap: '0.7rem', fontSize: '0.9rem' }}>
                    <AnimatedProgressBar
                      value={latestProgress.academicPerformance || 0}
                      label={`Overall Performance (${latestProgress.term})`}
                    />
                    <div><strong>Current Surah:</strong> {latestProgress.currentSurah || '—'}</div>
                    <div><strong>Current Para:</strong> {latestProgress.currentPara || '—'}</div>
                    <div><strong>Memorization:</strong> {latestProgress.memorizationStatus || '—'}</div>
                    <div><strong>Teacher Remarks:</strong> {latestProgress.teacherRemarks || '—'}</div>
                  </div>
                )}
              </div>

              <div className="card card-gold">
                <h3 style={{ marginBottom: '0.8rem' }}>Latest Madrasa Announcements</h3>
                {announcements.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', margin: 0 }}>No announcements at this time.</p>
                ) : (
                  <div style={{ display: 'grid', gap: '0.65rem' }}>
                    {announcements.slice(0, 3).map((a) => (
                      <div key={a.id} style={{ padding: '0.7rem', background: 'var(--bg-subtle)', borderRadius: '8px', borderLeft: '3px solid var(--gold)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <strong style={{ fontSize: '0.9rem' }}>{a.title}</strong>
                          <span className="badge badge-gold">{a.category}</span>
                        </div>
                        <p style={{ margin: '0.25rem 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          {a.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );

      case 'profile':
        return (
          <div className="card card-gold">
            <h2 style={{ marginBottom: '1.25rem' }}>Student & Admission Profile</h2>
            <div className="form-grid" style={{ fontSize: '0.92rem' }}>
              <div><strong>Student ID:</strong> {currentChild.studentId}</div>
              <div><strong>Full Name:</strong> {currentChild.studentName}</div>
              <div><strong>Course / Program:</strong> {currentChild.program || '—'}</div>
              <div><strong>Assigned Teacher:</strong> {currentChild.assignedTeacherName || '—'}</div>
              <div><strong>Father’s Name:</strong> {currentChild.fatherName || '—'}</div>
              <div><strong>Mother’s Name:</strong> {currentChild.motherName || '—'}</div>
              <div><strong>Date of Birth:</strong> {currentChild.dob || '—'}</div>
              <div><strong>Admission Date:</strong> {currentChild.admissionDate || '—'}</div>
              <div><strong>Contact Mobile:</strong> {currentChild.mobile || '—'}</div>
              <div><strong>Status:</strong> <StatusBadge status={currentChild.status} /></div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Address:</strong> {currentChild.address}, {currentChild.city}, {currentChild.state} {currentChild.pinCode}
              </div>
            </div>
          </div>
        );

      case 'academic':
        return (
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            {progress.length === 0 ? (
              <EmptyState icon={TrendingUp} title="No Academic Progress Records Yet" />
            ) : (
              progress.map((p) => (
                <div key={p.id} className="card card-gold" style={{ display: 'grid', gap: '1.1rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0 }}>{p.term}</h3>
                    <span className="badge badge-success">Overall: {p.academicPerformance || 0}%</span>
                  </div>

                  {Array.isArray(p.categories) && p.categories.length > 0 && (
                    <>
                      <div style={{ display: 'grid', gap: '0.65rem' }}>
                        {p.categories.map((cat, idx) => (
                          <AnimatedProgressBar key={idx} value={cat.score} label={cat.label} />
                        ))}
                      </div>
                      <div style={{ width: '100%', height: 240 }}>
                        <ResponsiveContainer>
                          <BarChart data={p.categories}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,163,78,0.22)" />
                            <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                            <YAxis domain={[0, 100]} />
                            <Tooltip />
                            <Bar dataKey="score" fill="#07583D" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </>
                  )}

                  <div className="form-grid" style={{ fontSize: '0.9rem' }}>
                    <div><strong>Islamic Studies:</strong> {p.islamicStudies || '—'}</div>
                    <div><strong>Arabic Learning:</strong> {p.arabicLearning || '—'}</div>
                    <div><strong>Achievements:</strong> {p.achievements || '—'}</div>
                    <div><strong>Areas for Improvement:</strong> {p.areasForImprovement || '—'}</div>
                  </div>

                  {p.teacherRemarks && (
                    <div style={{ background: 'var(--bg-subtle)', padding: '0.85rem', borderRadius: '8px', borderLeft: '3px solid var(--gold)' }}>
                      <strong>Teacher Feedback:</strong> {p.teacherRemarks}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        );

      case 'quran':
        return progress.length === 0 ? (
          <EmptyState icon={BookOpen} title="No Quran / Hifz Milestones Recorded Yet" />
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {progress.map((p) => (
              <div key={p.id} className="card card-gold">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.8rem' }}>
                  <h3 style={{ margin: 0 }}>{p.term}</h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Updated {formatDate(p.updatedAt)}</span>
                </div>
                <div className="form-grid-3" style={{ fontSize: '0.92rem' }}>
                  <div><strong>Quran Reading (Nazira):</strong><br />{p.quranReading || '—'}</div>
                  <div><strong>Current Surah:</strong><br />{p.currentSurah || '—'}</div>
                  <div><strong>Current Para (Juz):</strong><br />{p.currentPara || '—'}</div>
                  <div><strong>Memorization Status:</strong><br />{p.memorizationStatus || '—'}</div>
                  <div><strong>Revision (Murajaah):</strong><br />{p.revisionStatus || '—'}</div>
                  <div><strong>Teacher Remarks:</strong><br />{p.teacherRemarks || '—'}</div>
                </div>
              </div>
            ))}
          </div>
        );

      case 'attendance':
        return (
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            <div className="card card-gold" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <h3 style={{ margin: 0 }}>Monthly Attendance Summary</h3>
              <input
                type="month"
                className="form-control"
                style={{ flex: '0 1 180px', minWidth: '140px' }}
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />
            </div>

            <div className="stat-grid">
              <div className="card card-gold"><strong>Present Days</strong><h2>{attendanceStats.present}</h2></div>
              <div className="card card-gold"><strong>Absent Days</strong><h2>{attendanceStats.absent}</h2></div>
              <div className="card card-gold"><strong>Leave Days</strong><h2>{attendanceStats.leave}</h2></div>
              <div className="card card-gold"><strong>Monthly %</strong><h2 style={{ color: 'var(--emerald)' }}>{attendanceStats.pct}%</h2></div>
            </div>

            {attendanceStats.monthRecs.length === 0 ? (
              <EmptyState icon={CalendarCheck2} title="No Attendance Marked for Selected Month" />
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceStats.monthRecs.map((a) => (
                      <tr key={a.id}>
                        <td>{a.date}</td>
                        <td><StatusBadge status={a.status} /></td>
                        <td>{a.remarks || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );

      case 'videos':
        return videos.length === 0 ? (
          <EmptyState
            icon={Video}
            title="No Learning Videos Shared Yet"
            description="Private recitation clips or educational videos shared for your child or class will appear here."
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 270px), 1fr))', gap: '1.15rem' }}>
            {videos.map((v) => {
              const ytId = v.youtubeId || extractYouTubeId(v.videoUrl);
              const thumb = v.thumbnailUrl || (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '');
              return (
                <div
                  key={v.id}
                  className="card card-gold card-hover"
                  style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }}
                  onClick={() => setActiveVideo(v)}
                >
                  <div style={{ position: 'relative', height: '170px', background: '#09142E' }}>
                    {thumb && <img src={thumb} alt={v.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(9,20,46,0.35)' }}>
                      <PlayCircle size={44} color="#FFFFFF" />
                    </div>
                  </div>
                  <div style={{ padding: '1rem' }}>
                    <span className="badge badge-gold">{v.publishedDate}</span>
                    <h4 style={{ margin: '0.4rem 0 0.25rem' }}>{v.title}</h4>
                    <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{v.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        );

      case 'reports':
        return results.length === 0 ? (
          <EmptyState icon={Award} title="No Published Report Cards Yet" description="Published examination results and downloadable PDF report cards will appear here." />
        ) : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {results.map((r) => (
              <div key={r.id} className="card card-gold card-hover" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 style={{ margin: 0 }}>{r.examTitle}</h3>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    Score: <strong>{r.totalObtained}/{r.totalMax}</strong> ({r.percentage}%) • Grade: <strong>{r.grade}</strong>
                  </div>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setActiveReport(r)}>
                  View & Download PDF Report Card
                </button>
              </div>
            ))}
          </div>
        );

      case 'announcements':
        return announcements.length === 0 ? (
          <EmptyState icon={Megaphone} title="No Announcements" />
        ) : (
          <div style={{ display: 'grid', gap: '0.9rem' }}>
            {announcements.map((a) => (
              <div key={a.id} className="card card-gold">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                  <span className="badge badge-gold">{a.category}</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {a.eventDate || formatDate(a.createdAt)}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 0.3rem' }}>{a.title}</h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{a.content}</p>
              </div>
            ))}
          </div>
        );

      case 'documents':
        return documents.length === 0 ? (
          <EmptyState
            icon={FolderOpen}
            title="No Authorized Documents Available"
            description="Official documents authorized by the Madrasa administration (such as Bonafide Certificates or Receipts) will appear here."
          />
        ) : (
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            {documents.map((docItem) => (
              <div key={docItem.id} className="card card-gold" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <span className="badge badge-gold">{docItem.category}</span>
                  <h4 style={{ margin: '0.3rem 0 0' }}>{docItem.title}</h4>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Uploaded: {formatDate(docItem.uploadedAt)}
                  </div>
                </div>
                {demoActive ? (
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => toast.info('Demo Mode: Sample document preview. Live Firebase Storage links download directly in production.')}
                  >
                    <Download size={14} /> Demo Document
                  </button>
                ) : (
                  <a href={docItem.fileUrl} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm">
                    <Download size={14} /> Download
                  </a>
                )}
              </div>
            ))}
          </div>
        );

      case 'contact':
        return (
          <div className="form-grid">
            <div className="card card-gold">
              <h3>Quick WhatsApp Contact</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Message the Madrasa office directly for urgent queries regarding {currentChild?.studentName}.
              </p>
              {whatsappDigits ? (
                <a
                  href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                    `Assalamu Alaikum, Parent of ${currentChild?.studentName} (${currentChild?.studentId}).`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary"
                >
                  <MessageCircle size={17} /> Message on WhatsApp
                </a>
              ) : (
                <p style={{ color: 'var(--text-muted)' }}>WhatsApp number will appear once configured by Admin.</p>
              )}
            </div>

            <form onSubmit={handleSendEnquiry} className="card card-gold" style={{ display: 'grid', gap: '0.9rem' }}>
              <h3 style={{ margin: 0 }}>Send Internal Enquiry to Teacher / Office</h3>
              <div className="form-group">
                <label className="form-label">Subject *</label>
                <input className="form-control" value={enquiry.subject} onChange={(e) => setEnquiry({ ...enquiry, subject: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Message *</label>
                <textarea rows={4} className="form-control" value={enquiry.message} onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })} required />
              </div>
              <button type="submit" className="btn btn-navy" disabled={sendingEnquiry}>
                <Send size={15} /> {sendingEnquiry ? 'Sending...' : 'Send Enquiry'}
              </button>
            </form>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <DashboardShell
      portalTitle="Parent Portal"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerExtra={childSelector}
      notifications={announcements.slice(0, 4).map((a) => ({ title: a.title, detail: a.category }))}
    >
      {renderContent()}

      {activeVideo && (
        <div className="modal-backdrop" onClick={() => setActiveVideo(null)}>
          <div className="modal-panel modal-panel-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>{activeVideo.title}</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveVideo(null)}>
                <X size={15} />
              </button>
            </div>
            {(activeVideo.youtubeId || extractYouTubeId(activeVideo.videoUrl)) ? (
              <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
                <iframe
                  src={`https://www.youtube.com/embed/${activeVideo.youtubeId || extractYouTubeId(activeVideo.videoUrl)}`}
                  title={activeVideo.title}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, borderRadius: '10px' }}
                  allowFullScreen
                />
              </div>
            ) : (
              <video src={activeVideo.videoUrl} controls style={{ width: '100%', borderRadius: '10px' }} />
            )}
            <p style={{ marginTop: '0.85rem', marginBottom: 0 }}>{activeVideo.description}</p>
          </div>
        </div>
      )}

      {activeReport && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-panel-lg">
            <div className="modal-header no-print">
              <h3 style={{ margin: 0 }}>Report Card — {activeReport.examTitle}</h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleDownloadReportPdf}>
                  <Download size={14} /> Download PDF
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
                  <Printer size={14} /> Print
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveReport(null)}>
                  <X size={15} />
                </button>
              </div>
            </div>
            <div ref={reportRef}>
              <PrintableReportCard result={activeReport} student={currentChild} />
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
