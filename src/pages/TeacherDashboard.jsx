import React, { useCallback, useEffect, useState } from 'react';
import {
  Users,
  BookOpenCheck,
  CalendarCheck2,
  ClipboardList,
  Video
} from 'lucide-react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import DashboardShell from '../components/layout/DashboardShell';
import EmptyState from '../components/common/EmptyState';
import { SkeletonCard } from '../components/common/LoadingScreen';
import { db, isFirebaseConfigured } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import AdminProgressTab from '../components/admin/AdminProgressTab';
import AdminAttendanceTab from '../components/admin/AdminAttendanceTab';
import AdminExamsTab from '../components/admin/AdminExamsTab';
import AdminVideosTab from '../components/admin/AdminVideosTab';
import {
  fetchAllExams,
  fetchAllLearningVideos,
  fetchAllProgramsAdmin,
  fetchAllProgress
} from '../services/adminService';

export default function TeacherDashboard() {
  const { profile, user } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('students');
  const [loading, setLoading] = useState(true);

  const [students, setStudents] = useState([]);
  const [progressList, setProgressList] = useState([]);
  const [exams, setExams] = useState([]);
  const [videos, setVideos] = useState([]);
  const [programs, setPrograms] = useState([]);

  const loadScopedData = useCallback(async () => {
    if (!isFirebaseConfigured || !db || !user) return;
    try {
      const assignedClasses = profile?.assignedClasses || [];
      let stuList = [];
      if (assignedClasses.length > 0) {
        const snap = await getDocs(
          query(collection(db, 'students'), where('program', 'in', assignedClasses.slice(0, 10)))
        );
        stuList = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      } else {
        const snap = await getDocs(
          query(collection(db, 'students'), where('assignedTeacherId', '==', user.uid))
        );
        stuList = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }
      setStudents(stuList);

      const [prog, exm, vid, prgs] = await Promise.all([
        fetchAllProgress().catch(() => []),
        fetchAllExams().catch(() => []),
        fetchAllLearningVideos().catch(() => []),
        fetchAllProgramsAdmin().catch(() => [])
      ]);

      const allowedIds = new Set(stuList.map((s) => s.studentId));
      setProgressList(prog.filter((p) => allowedIds.has(p.studentId)));
      setExams(exm);
      setVideos(vid);
      setPrograms(prgs);
    } catch (err) {
      toast.error(err.message || 'Could not load assigned class data.');
    } finally {
      setLoading(false);
    }
  }, [profile?.assignedClasses, user, toast]);

  useEffect(() => {
    loadScopedData();
  }, [loadScopedData]);

  const navItems = [
    { id: 'students', label: 'Assigned Students', icon: Users },
    { id: 'progress', label: 'Update Progress', icon: BookOpenCheck },
    { id: 'attendance', label: 'Mark Attendance', icon: CalendarCheck2 },
    { id: 'exams', label: 'Exam Marks', icon: ClipboardList },
    { id: 'videos', label: 'Learning Videos', icon: Video }
  ];

  const renderTab = () => {
    if (loading) return <SkeletonCard lines={4} />;

    switch (activeTab) {
      case 'students':
        return students.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No Assigned Students Yet"
            description="Students assigned to your classes by the Madrasa Admin will appear here."
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Name</th>
                  <th>Father’s Name</th>
                  <th>Program</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.studentId}>
                    <td><strong>{s.studentId}</strong></td>
                    <td>{s.studentName}</td>
                    <td>{s.fatherName || '—'}</td>
                    <td>{s.program}</td>
                    <td>{s.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'progress':
        return (
          <AdminProgressTab
            students={students}
            progressList={progressList}
            onRefresh={loadScopedData}
            editorName={profile?.name || 'Teacher'}
          />
        );
      case 'attendance':
        return <AdminAttendanceTab students={students} />;
      case 'exams':
        return (
          <AdminExamsTab
            exams={exams}
            students={students}
            programs={programs}
            onRefresh={loadScopedData}
          />
        );
      case 'videos':
        return (
          <AdminVideosTab
            videos={videos}
            students={students}
            programs={programs}
            onRefresh={loadScopedData}
          />
        );
      default:
        return null;
    }
  };

  return (
    <DashboardShell
      portalTitle="Teacher Portal"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {renderTab()}
    </DashboardShell>
  );
}
