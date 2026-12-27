import React from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  UserCheck,
  Award,
  FileClock,
  FileCheck2,
  GraduationCap,
  BookOpen,
  RefreshCw
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { formatDateTime } from '../../utils/formatters';
import StatusBadge from '../common/StatusBadge';
import { AnimatedCounter } from '../common/MotionPrimitives';

const CHART_COLORS = ['#07583D', '#C9A34E', '#101F43', '#A61B1B'];

export default function AdminOverviewTab({
  students = [],
  admissions = [],
  teachers = [],
  programs = [],
  announcements = [],
  onSyncStats,
  syncing,
  onNavigateTab
}) {
  const activeStudents = students.filter((s) => s.status === 'Active').length;
  const farighStudents = students.filter((s) => s.status === 'Completed / Farigh').length;
  const pendingAdmissions = admissions.filter((a) =>
    ['Submitted', 'Under Review', 'Documents Required'].includes(a.status)
  ).length;
  const approvedAdmissions = admissions.filter((a) => a.status === 'Approved').length;

  const studentStatusData = [
    { name: 'Active', count: activeStudents },
    { name: 'Farigh', count: farighStudents },
    { name: 'Transferred', count: students.filter((s) => s.status === 'Transferred').length },
    { name: 'Inactive', count: students.filter((s) => s.status === 'Inactive').length }
  ];

  const admissionChartData = [
    { name: 'Submitted', value: admissions.filter((a) => a.status === 'Submitted').length },
    { name: 'Under Review', value: admissions.filter((a) => a.status === 'Under Review').length },
    { name: 'Docs Needed', value: admissions.filter((a) => a.status === 'Documents Required').length },
    { name: 'Approved', value: approvedAdmissions },
    { name: 'Rejected', value: admissions.filter((a) => a.status === 'Rejected').length }
  ].filter((d) => d.value > 0);

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem'
        }}
      >
        <div>
          <h1 style={{ fontSize: '1.9rem', marginBottom: '0.2rem' }}>Institutional Overview</h1>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>
            Real-time management overview for Madrasa Al Shaikh Mahfooz Qasmi, Malegaon.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={onSyncStats}
          disabled={syncing}
        >
          <RefreshCw size={15} className={syncing ? 'spin' : ''} />
          {syncing ? 'Syncing...' : 'Sync Public Homepage Stats'}
        </button>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        <KpiCard icon={Users} label="Total Student Records" value={students.length} color="#101F43" delay={0} />
        <KpiCard icon={UserCheck} label="Currently Studying" value={activeStudents} color="#07583D" delay={0.04} />
        <KpiCard icon={Award} label="Farigh / Graduated" value={farighStudents} color="#C9A34E" delay={0.08} />
        <KpiCard
          icon={FileClock}
          label="Pending Admissions"
          value={pendingAdmissions}
          color="#946200"
          delay={0.12}
          onClick={() => onNavigateTab('admissions')}
        />
        <KpiCard icon={FileCheck2} label="Approved Admissions" value={approvedAdmissions} color="#07583D" delay={0.16} />
        <KpiCard icon={GraduationCap} label="Teachers (Asatizah)" value={teachers.length} color="#101F43" delay={0.2} />
        <KpiCard
          icon={BookOpen}
          label="Active Programs"
          value={programs.filter((p) => p.isActive !== false).length}
          color="#07583D"
          delay={0.24}
        />
      </div>

      {/* Charts Row */}
      <div className="form-grid">
        <div className="card card-gold">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Student Enrollment Breakdown</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={studentStatusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(201,163,78,0.22)" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#07583D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card card-gold">
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>Admission Pipeline Status</h3>
          {admissionChartData.length === 0 ? (
            <div style={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              No admission applications submitted yet.
            </div>
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={admissionChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={82}
                    label
                  >
                    {admissionChartData.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activities */}
      <div className="form-grid">
        <div className="card card-gold">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Recent Admission Applications</h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigateTab('admissions')}>
              View All
            </button>
          </div>
          {admissions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No applications received yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {admissions.slice(0, 5).map((app) => (
                <div
                  key={app.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    background: 'var(--bg-subtle)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{app.studentName}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {app.applicationId} • {app.applyingFor}
                    </div>
                  </div>
                  <StatusBadge status={app.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card card-gold">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Recent Announcements</h3>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigateTab('announcements')}>
              Manage
            </button>
          </div>
          {announcements.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>No announcements published yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              {announcements.slice(0, 5).map((ann) => (
                <div
                  key={ann.id}
                  style={{
                    padding: '0.65rem 0.85rem',
                    borderRadius: '8px',
                    background: 'var(--bg-subtle)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <strong style={{ fontSize: '0.9rem' }}>{ann.title}</strong>
                    <span className="badge badge-gold">{ann.category}</span>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    Audience: {ann.audience} • {formatDateTime(ann.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, color, delay = 0, onClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="card card-gold card-hover"
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.9rem',
        cursor: onClick ? 'pointer' : 'default'
      }}
    >
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '12px',
          background: `${color}18`,
          color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0
        }}
      >
        <Icon size={22} />
      </div>
      <div>
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.8rem', fontWeight: 700, lineHeight: 1 }}>
          <AnimatedCounter value={value} />
        </div>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, marginTop: '0.2rem' }}>
          {label}
        </div>
      </div>
    </motion.div>
  );
}
