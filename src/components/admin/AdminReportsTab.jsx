import React from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { useDemo } from '../../contexts/DemoContext';
import { exportRowsToCsv, formatDate } from '../../utils/formatters';
import { generateTabularPdf } from '../../utils/pdfGenerator';
import { fetchAttendanceByMonth, fetchExamResults } from '../../services/adminService';

export default function AdminReportsTab({ students = [], admissions = [], progressList = [] }) {
  const { demoActive, demoStore } = useDemo();
  const toast = useToast();

  const downloadStudentsReport = (type) => {
    const cols = ['Student ID', 'Name', 'Father', 'Program', 'Mobile', 'Status', 'Admission Date'];
    const rows = students.map((s) => [
      s.studentId,
      s.studentName,
      s.fatherName || '—',
      s.program || '—',
      s.mobile || '—',
      s.status,
      s.admissionDate || '—'
    ]);
    if (type === 'csv') {
      exportRowsToCsv('MSMQ-Students-Report.csv', cols, rows);
    } else {
      generateTabularPdf({
        title: 'Complete Student Directory Report',
        subtitle: `Total Records: ${rows.length}`,
        columns: cols,
        rows,
        filename: 'MSMQ-Students-Report.pdf'
      });
    }
    toast.success(`Students ${type.toUpperCase()} report downloaded.`);
  };

  const downloadFarighReport = (type) => {
    const farigh = students.filter((s) => s.status === 'Completed / Farigh');
    const cols = ['Student ID', 'Graduate Name', 'Father', 'Program Completed', 'Completion Date', 'Mobile'];
    const rows = farigh.map((s) => [
      s.studentId,
      s.studentName,
      s.fatherName || '—',
      s.program || '—',
      s.completionDate || '—',
      s.mobile || '—'
    ]);
    if (type === 'csv') exportRowsToCsv('MSMQ-Farigh-Students.csv', cols, rows);
    else {
      generateTabularPdf({
        title: 'Completed (Farigh) Students Report',
        subtitle: `Total Farigh Scholars: ${rows.length}`,
        columns: cols,
        rows,
        filename: 'MSMQ-Farigh-Students.pdf'
      });
    }
    toast.success(`Farigh students ${type.toUpperCase()} report downloaded.`);
  };

  const downloadAdmissionsReport = (type) => {
    const cols = ['Application ID', 'Applicant', 'Father', 'Applying For', 'Mobile', 'Status', 'Student ID'];
    const rows = admissions.map((a) => [
      a.applicationId,
      a.studentName,
      a.fatherName,
      a.applyingFor,
      a.mobile,
      a.status,
      a.generatedStudentId || 'Pending'
    ]);
    if (type === 'csv') exportRowsToCsv('MSMQ-Admissions-Report.csv', cols, rows);
    else {
      generateTabularPdf({
        title: 'Admissions Register Report',
        subtitle: `Total Applications: ${rows.length}`,
        columns: cols,
        rows,
        filename: 'MSMQ-Admissions-Report.pdf'
      });
    }
    toast.success(`Admissions ${type.toUpperCase()} report downloaded.`);
  };

  const downloadAttendanceReport = async (type) => {
    const month = new Date().toISOString().slice(0, 7);
    const recs = demoActive
      ? demoStore.attendance.filter((r) => r.month === month)
      : await fetchAttendanceByMonth(month);
    const cols = ['Student ID', 'Student Name', 'Program', 'Date', 'Status', 'Remarks'];
    const rows = recs.map((r) => [r.studentId, r.studentName, r.program || '—', r.date, r.status, r.remarks || '']);
    if (type === 'csv') exportRowsToCsv(`MSMQ-Attendance-${month}.csv`, cols, rows);
    else {
      generateTabularPdf({
        title: `Monthly Attendance Report (${month})`,
        subtitle: `Total Entries: ${rows.length}`,
        columns: cols,
        rows,
        filename: `MSMQ-Attendance-${month}.pdf`
      });
    }
    toast.success(`Attendance ${type.toUpperCase()} report downloaded.`);
  };

  const downloadAcademicReport = async (type) => {
    const results = demoActive ? demoStore.examResults : await fetchExamResults();
    const cols = ['Student ID', 'Student Name', 'Exam', 'Score', 'Percentage', 'Grade'];
    const rows =
      results.length > 0
        ? results.map((r) => [
            r.studentId,
            r.studentName,
            r.examTitle,
            `${r.totalObtained}/${r.totalMax}`,
            `${r.percentage}%`,
            r.grade
          ])
        : progressList.map((p) => [
            p.studentId,
            p.studentName,
            p.term,
            `${p.academicPerformance || 0}%`,
            `${p.academicPerformance || 0}%`,
            p.memorizationStatus || 'In Progress'
          ]);

    if (type === 'csv') exportRowsToCsv('MSMQ-Academic-Performance.csv', cols, rows);
    else {
      generateTabularPdf({
        title: 'Academic Performance & Results Report',
        subtitle: `Generated on ${formatDate(new Date())}`,
        columns: cols,
        rows,
        filename: 'MSMQ-Academic-Performance.pdf'
      });
    }
    toast.success(`Academic performance ${type.toUpperCase()} report downloaded.`);
  };

  const reportCards = [
    {
      title: 'All Students Directory',
      desc: 'Complete list of enrolled, transferred, and graduated students with Student IDs.',
      onCsv: () => downloadStudentsReport('csv'),
      onPdf: () => downloadStudentsReport('pdf')
    },
    {
      title: 'Current Month Attendance',
      desc: 'Daily attendance logs for the current month across all active classes.',
      onCsv: () => downloadAttendanceReport('csv'),
      onPdf: () => downloadAttendanceReport('pdf')
    },
    {
      title: 'Academic Performance & Results',
      desc: 'Examination scores, grades, and student progress evaluations.',
      onCsv: () => downloadAcademicReport('csv'),
      onPdf: () => downloadAcademicReport('pdf')
    },
    {
      title: 'Online Admissions Register',
      desc: 'All submitted applications, statuses, and converted Student IDs.',
      onCsv: () => downloadAdmissionsReport('csv'),
      onPdf: () => downloadAdmissionsReport('pdf')
    },
    {
      title: 'Completed (Farigh) Students',
      desc: 'Historical archive of students who completed their Madrasa studies.',
      onCsv: () => downloadFarighReport('csv'),
      onPdf: () => downloadFarighReport('pdf')
    }
  ];

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>Institutional Reports (PDF & CSV)</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
          Generate official printable PDF reports and Excel-compatible CSV exports directly from Firestore.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 270px), 1fr))', gap: '1.15rem' }}>
        {reportCards.map((rc) => (
          <div key={rc.title} className="card card-gold" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '0.3rem' }}>{rc.title}</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.86rem' }}>{rc.desc}</p>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem', marginTop: 'auto' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={rc.onPdf}>
                <FileText size={14} /> Download PDF
              </button>
              <button type="button" className="btn btn-outline btn-sm" onClick={rc.onCsv}>
                <FileSpreadsheet size={14} /> Export CSV
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
