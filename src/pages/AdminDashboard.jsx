import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  BookOpenCheck,
  CalendarCheck2,
  ClipboardList,
  Video,
  UserCheck,
  FileText,
  GraduationCap,
  Megaphone,
  MessageCircle,
  Image as ImageIcon,
  Globe,
  BarChart3,
  Settings
} from 'lucide-react';
import DashboardShell from '../components/layout/DashboardShell';
import { SkeletonCard } from '../components/common/LoadingScreen';
import { useAuth } from '../contexts/AuthContext';
import { useDemo } from '../contexts/DemoContext';
import { useToast } from '../contexts/ToastContext';
import {
  fetchAllStudents,
  fetchAllAdmissions,
  fetchAllProgress,
  fetchAllExams,
  fetchAllLearningVideos,
  fetchAllUsersByRole,
  fetchAllTeachers,
  fetchAllAnnouncementsAdmin,
  fetchAllProgramsAdmin,
  fetchAllContactMessages,
  syncLiveStatistics
} from '../services/adminService';
import { fetchPublicGallery, fetchSiteContentOnce } from '../services/publicService';
import { fetchWhatsAppHistory } from '../services/whatsappService';

import AdminOverviewTab from '../components/admin/AdminOverviewTab';
import AdminStudentsTab from '../components/admin/AdminStudentsTab';
import AdminProgressTab from '../components/admin/AdminProgressTab';
import AdminAttendanceTab from '../components/admin/AdminAttendanceTab';
import AdminExamsTab from '../components/admin/AdminExamsTab';
import AdminVideosTab from '../components/admin/AdminVideosTab';
import AdminParentsTab from '../components/admin/AdminParentsTab';
import AdminAdmissionsTab from '../components/admin/AdminAdmissionsTab';
import AdminTeachersTab from '../components/admin/AdminTeachersTab';
import AdminAnnouncementsTab from '../components/admin/AdminAnnouncementsTab';
import AdminWhatsAppTab from '../components/admin/AdminWhatsAppTab';
import AdminGalleryTab from '../components/admin/AdminGalleryTab';
import AdminContentTab from '../components/admin/AdminContentTab';
import AdminReportsTab from '../components/admin/AdminReportsTab';
import AdminSettingsTab from '../components/admin/AdminSettingsTab';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [students, setStudents] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [progressList, setProgressList] = useState([]);
  const [exams, setExams] = useState([]);
  const [videos, setVideos] = useState([]);
  const [parents, setParents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [siteContent, setSiteContent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [whatsappHistory, setWhatsappHistory] = useState([]);

  const { profile } = useAuth();
  const { demoActive, demoStore, setDemoStore } = useDemo();
  const toast = useToast();

  const loadAll = useCallback(async () => {
    if (demoActive) {
      setStudents(demoStore.students);
      setAdmissions(demoStore.admissions);
      setProgressList(demoStore.progress);
      setExams(demoStore.exams);
      setVideos(demoStore.videos);
      setParents(demoStore.parents);
      setTeachers(demoStore.teachers);
      setAnnouncements(demoStore.announcements);
      setGallery(demoStore.gallery);
      setPrograms(demoStore.programs);
      setSiteContent(demoStore.siteContent);
      setMessages(demoStore.messages);
      setWhatsappHistory(demoStore.whatsappHistory);
      setLoading(false);
      return;
    }

    try {
      const [
        stu,
        adm,
        prog,
        exm,
        vid,
        par,
        tch,
        ann,
        gal,
        prgs,
        cnt,
        msgs,
        waHist
      ] = await Promise.all([
        fetchAllStudents(),
        fetchAllAdmissions(),
        fetchAllProgress(),
        fetchAllExams(),
        fetchAllLearningVideos(),
        fetchAllUsersByRole('parent'),
        fetchAllTeachers(),
        fetchAllAnnouncementsAdmin(),
        fetchPublicGallery(),
        fetchAllProgramsAdmin(),
        fetchSiteContentOnce(),
        fetchAllContactMessages(),
        fetchWhatsAppHistory()
      ]);

      setStudents(stu);
      setAdmissions(adm);
      setProgressList(prog);
      setExams(exm);
      setVideos(vid);
      setParents(par);
      setTeachers(tch);
      setAnnouncements(ann);
      setGallery(gal);
      setPrograms(prgs);
      setSiteContent(cnt);
      setMessages(msgs);
      setWhatsappHistory(waHist);
    } catch (err) {
      toast.error(err.message || 'Error loading dashboard records.');
    } finally {
      setLoading(false);
    }
  }, [demoActive, demoStore, toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSyncStats = async () => {
    if (demoActive) {
      toast.info('Demo Mode: Homepage showcase counters are already synchronized with Demo Data.');
      return;
    }
    setSyncing(true);
    try {
      await syncLiveStatistics();
      toast.success('Public homepage live statistics synchronized with Firestore.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleDemoWhatsAppLog = (record) => {
    setDemoStore((prev) => ({
      ...prev,
      whatsappHistory: [record, ...prev.whatsappHistory]
    }));
  };

  const pendingAdmissionsCount = useMemo(
    () =>
      admissions.filter((a) =>
        ['Submitted', 'Under Review', 'Documents Required'].includes(a.status)
      ).length,
    [admissions]
  );

  const unreadMessagesCount = useMemo(
    () => messages.filter((m) => m.status === 'Unread').length,
    [messages]
  );

  const notifications = useMemo(() => {
    const items = [];
    admissions
      .filter((a) => a.status === 'Submitted')
      .slice(0, 4)
      .forEach((a) =>
        items.push({
          title: `New Admission: ${a.studentName}`,
          detail: `${a.applicationId} • ${a.applyingFor}`
        })
      );
    messages
      .filter((m) => m.status === 'Unread')
      .slice(0, 3)
      .forEach((m) =>
        items.push({
          title: `Enquiry from ${m.name}`,
          detail: m.subject
        })
      );
    return items;
  }, [admissions, messages]);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'admissions', label: 'Admissions', icon: FileText, badge: pendingAdmissionsCount },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'progress', label: 'Student Progress', icon: BookOpenCheck },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck2 },
    { id: 'exams', label: 'Exams & Results', icon: ClipboardList },
    { id: 'videos', label: 'Learning Videos', icon: Video },
    { id: 'whatsapp', label: 'WhatsApp Broadcast', icon: MessageCircle },
    { id: 'parents', label: 'Parents', icon: UserCheck },
    { id: 'teachers', label: 'Teachers', icon: GraduationCap },
    { id: 'announcements', label: 'Announcements', icon: Megaphone },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon },
    { id: 'content', label: 'Website Content', icon: Globe, badge: unreadMessagesCount },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const renderTab = () => {
    if (loading) {
      return (
        <div className="form-grid">
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
          <SkeletonCard lines={4} />
        </div>
      );
    }

    switch (activeTab) {
      case 'overview':
        return (
          <AdminOverviewTab
            students={students}
            admissions={admissions}
            teachers={teachers}
            programs={programs}
            announcements={announcements}
            onSyncStats={handleSyncStats}
            syncing={syncing}
            onNavigateTab={setActiveTab}
          />
        );
      case 'admissions':
        return <AdminAdmissionsTab admissions={admissions} teachers={teachers} onRefresh={loadAll} />;
      case 'students':
        return <AdminStudentsTab students={students} programs={programs} teachers={teachers} onRefresh={loadAll} />;
      case 'progress':
        return (
          <AdminProgressTab
            students={students}
            progressList={progressList}
            onRefresh={loadAll}
            editorName={demoActive ? 'Admin (Demo)' : profile?.name || 'Admin'}
          />
        );
      case 'attendance':
        return <AdminAttendanceTab students={students} />;
      case 'exams':
        return <AdminExamsTab exams={exams} students={students} programs={programs} onRefresh={loadAll} />;
      case 'videos':
        return <AdminVideosTab videos={videos} students={students} programs={programs} onRefresh={loadAll} />;
      case 'whatsapp':
        return (
          <AdminWhatsAppTab
            parents={parents}
            students={students}
            programs={programs}
            history={whatsappHistory}
            isDemoMode={demoActive}
            onDemoLogBroadcast={handleDemoWhatsAppLog}
            onRefresh={loadAll}
          />
        );
      case 'parents':
        return <AdminParentsTab parents={parents} students={students} onRefresh={loadAll} />;
      case 'teachers':
        return <AdminTeachersTab teachers={teachers} programs={programs} onRefresh={loadAll} />;
      case 'announcements':
        return <AdminAnnouncementsTab announcements={announcements} onRefresh={loadAll} />;
      case 'gallery':
        return <AdminGalleryTab gallery={gallery} onRefresh={loadAll} />;
      case 'content':
        return (
          <AdminContentTab
            siteContent={siteContent}
            programs={programs}
            messages={messages}
            onRefresh={loadAll}
          />
        );
      case 'reports':
        return <AdminReportsTab students={students} admissions={admissions} progressList={progressList} />;
      case 'settings':
        return <AdminSettingsTab onSyncStats={handleSyncStats} syncing={syncing} />;
      default:
        return null;
    }
  };

  return (
    <DashboardShell
      portalTitle="Admin Dashboard"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      notifications={notifications}
    >
      {renderTab()}
    </DashboardShell>
  );
}
