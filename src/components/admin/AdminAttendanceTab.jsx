import React, { useEffect, useMemo, useState } from 'react';
import { CalendarCheck2, Save, Download } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import { useDemo } from '../../contexts/DemoContext';
import {
  fetchAttendanceByDate,
  fetchAttendanceByMonth,
  saveDailyAttendance
} from '../../services/adminService';
import { exportRowsToCsv } from '../../utils/formatters';

export default function AdminAttendanceTab({ students = [] }) {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [programFilter, setProgramFilter] = useState('All');
  const [dailyMap, setDailyMap] = useState({});
  const [monthlyRecords, setMonthlyRecords] = useState([]);
  const [saving, setSaving] = useState(false);

  const { user } = useAuth();
  const { demoActive, demoStore, setDemoStore } = useDemo();
  const toast = useToast();

  const activeStudents = useMemo(
    () =>
      students.filter(
        (s) => s.status === 'Active' && (programFilter === 'All' || s.program === programFilter)
      ),
    [students, programFilter]
  );

  const programs = useMemo(
    () => Array.from(new Set(students.map((s) => s.program).filter(Boolean))),
    [students]
  );

  useEffect(() => {
    if (demoActive) {
      const recs = demoStore.attendance.filter((r) => r.date === selectedDate);
      const map = {};
      recs.forEach((r) => {
        map[r.studentId] = { status: r.status, remarks: r.remarks || '' };
      });
      setDailyMap(map);
      return;
    }
    fetchAttendanceByDate(selectedDate).then((recs) => {
      const map = {};
      recs.forEach((r) => {
        map[r.studentId] = { status: r.status, remarks: r.remarks || '' };
      });
      setDailyMap(map);
    });
  }, [selectedDate, demoActive, demoStore.attendance]);

  useEffect(() => {
    if (demoActive) {
      setMonthlyRecords(demoStore.attendance.filter((r) => r.month === selectedMonth));
      return;
    }
    fetchAttendanceByMonth(selectedMonth).then(setMonthlyRecords);
  }, [selectedMonth, demoActive, demoStore.attendance]);

  const setStudentAttendance = (studentId, field, value) => {
    setDailyMap((prev) => ({
      ...prev,
      [studentId]: {
        status: prev[studentId]?.status || 'Present',
        remarks: prev[studentId]?.remarks || '',
        [field]: value
      }
    }));
  };

  const markAll = (status) => {
    const next = { ...dailyMap };
    activeStudents.forEach((s) => {
      next[s.studentId] = { status, remarks: next[s.studentId]?.remarks || '' };
    });
    setDailyMap(next);
  };

  const handleSave = async () => {
    if (activeStudents.length === 0) return;
    setSaving(true);
    try {
      const payload = activeStudents.map((s) => ({
        studentId: s.studentId,
        studentName: s.studentName,
        program: s.program || '',
        status: dailyMap[s.studentId]?.status || 'Present',
        remarks: dailyMap[s.studentId]?.remarks || ''
      }));
      if (demoActive) {
        const month = selectedDate.slice(0, 7);
        setDemoStore((prev) => {
          const withoutDate = prev.attendance.filter((r) => r.date !== selectedDate);
          const added = payload.map((p) => ({
            id: `${p.studentId}_${selectedDate}`,
            ...p,
            date: selectedDate,
            month
          }));
          return { ...prev, attendance: [...added, ...withoutDate] };
        });
        toast.success(`Demo Mode: Attendance updated for ${selectedDate}.`);
        setSaving(false);
        return;
      }
      await saveDailyAttendance(selectedDate, payload, user?.uid || 'admin');
      toast.success(`Attendance saved for ${selectedDate}.`);
      fetchAttendanceByMonth(selectedMonth).then(setMonthlyRecords);
    } catch (err) {
      toast.error(err.message || 'Failed to save attendance.');
    } finally {
      setSaving(false);
    }
  };

  const monthlySummary = useMemo(() => {
    const byStudent = {};
    monthlyRecords.forEach((r) => {
      if (!byStudent[r.studentId]) {
        byStudent[r.studentId] = {
          studentId: r.studentId,
          studentName: r.studentName || r.studentId,
          present: 0,
          absent: 0,
          leave: 0,
          total: 0
        };
      }
      byStudent[r.studentId].total += 1;
      if (r.status === 'Present') byStudent[r.studentId].present += 1;
      else if (r.status === 'Absent') byStudent[r.studentId].absent += 1;
      else if (r.status === 'Leave') byStudent[r.studentId].leave += 1;
    });
    return Object.values(byStudent);
  }, [monthlyRecords]);

  const exportMonthlyCsv = () => {
    exportRowsToCsv(
      `MSMQ-Attendance-${selectedMonth}.csv`,
      ['Student ID', 'Student Name', 'Present', 'Absent', 'Leave', 'Total Marked', 'Percentage'],
      monthlySummary.map((m) => [
        m.studentId,
        m.studentName,
        m.present,
        m.absent,
        m.leave,
        m.total,
        m.total ? `${((m.present / m.total) * 100).toFixed(1)}%` : '0%'
      ])
    );
    toast.success('Monthly attendance report exported.');
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>Attendance Management</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
          Record daily attendance (Present, Absent, Leave) and review monthly percentages.
        </p>
      </div>

      {/* Daily Attendance Panel */}
      <div className="card card-gold" style={{ display: 'grid', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="date"
              className="form-control"
              style={{ flex: '1 1 160px' }}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
            <select
              className="form-control"
              style={{ flex: '1 1 190px' }}
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
            >
              <option value="All">All Active Classes</option>
              {programs.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => markAll('Present')}>
              Mark All Present
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving || activeStudents.length === 0}>
              <Save size={15} /> {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </div>

        {activeStudents.length === 0 ? (
          <EmptyState
            icon={CalendarCheck2}
            title="No Active Students for Attendance"
            description="Enroll active students to begin marking daily attendance."
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Student Name</th>
                  <th>Class / Program</th>
                  <th>Status</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {activeStudents.map((s) => {
                  const rec = dailyMap[s.studentId] || { status: 'Present', remarks: '' };
                  return (
                    <tr key={s.studentId}>
                      <td><strong>{s.studentId}</strong></td>
                      <td>{s.studentName}</td>
                      <td>{s.program || '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          {['Present', 'Absent', 'Leave'].map((st) => (
                            <button
                              key={st}
                              type="button"
                              className={`btn btn-sm ${
                                rec.status === st
                                  ? st === 'Present'
                                    ? 'btn-primary'
                                    : st === 'Absent'
                                    ? 'btn-danger'
                                    : 'btn-gold'
                                  : 'btn-outline'
                              }`}
                              onClick={() => setStudentAttendance(s.studentId, 'status', st)}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td>
                        <input
                          className="form-control"
                          style={{ padding: '0.4rem 0.65rem', fontSize: '0.84rem' }}
                          value={rec.remarks}
                          onChange={(e) => setStudentAttendance(s.studentId, 'remarks', e.target.value)}
                          placeholder="Optional note..."
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Monthly Report */}
      <div className="card card-gold" style={{ display: 'grid', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>Monthly Attendance Summary</h3>
          <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
            <input
              type="month"
              className="form-control"
              style={{ width: '175px' }}
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
            <button type="button" className="btn btn-outline btn-sm" onClick={exportMonthlyCsv}>
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        {monthlySummary.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            No attendance records saved for {selectedMonth} yet.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Student Name</th>
                  <th>Present</th>
                  <th>Absent</th>
                  <th>Leave</th>
                  <th>Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {monthlySummary.map((m) => {
                  const pct = m.total ? ((m.present / m.total) * 100).toFixed(1) : '0.0';
                  return (
                    <tr key={m.studentId}>
                      <td><strong>{m.studentId}</strong></td>
                      <td>{m.studentName}</td>
                      <td><span className="badge badge-success">{m.present}</span></td>
                      <td><span className="badge badge-danger">{m.absent}</span></td>
                      <td><span className="badge badge-warning">{m.leave}</span></td>
                      <td><strong>{pct}%</strong></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
