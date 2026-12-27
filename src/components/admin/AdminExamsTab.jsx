import React, { useEffect, useRef, useState } from 'react';
import { ClipboardList, Plus, Award, Printer, Download, X } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import StatusBadge from '../common/StatusBadge';
import PrintableReportCard from '../common/PrintableReportCard';
import { useToast } from '../../contexts/ToastContext';
import { useDemo } from '../../contexts/DemoContext';
import { fetchExamResults, saveExam, saveExamResult } from '../../services/adminService';
import { calculateGrade } from '../../utils/formatters';
import { downloadElementAsPdf } from '../../utils/pdfGenerator';

export default function AdminExamsTab({ exams = [], students = [], programs = [], onRefresh }) {
  const [examModal, setExamModal] = useState(false);
  const [examForm, setExamForm] = useState({
    title: '',
    academicYear: '2026',
    program: '',
    examDate: new Date().toISOString().slice(0, 10),
    isPublished: true,
    subjects: [
      { name: 'Quran Nazira / Hifz', maxMarks: 100 },
      { name: 'Tajweed', maxMarks: 100 },
      { name: 'Islamic Studies', maxMarks: 100 }
    ]
  });

  const [selectedExamId, setSelectedExamId] = useState(exams[0]?.id || '');
  const [results, setResults] = useState([]);
  const [marksModalStudent, setMarksModalStudent] = useState(null);
  const [marksList, setMarksList] = useState([]);
  const [remarks, setRemarks] = useState('');
  const [publishResult, setPublishResult] = useState(true);
  const [saving, setSaving] = useState(false);

  const [reportPreview, setReportPreview] = useState(null);
  const reportRef = useRef(null);
  const { demoActive, demoStore } = useDemo();
  const toast = useToast();

  useEffect(() => {
    if (!selectedExamId && exams.length > 0) {
      setSelectedExamId(exams[0].id);
    }
  }, [exams, selectedExamId]);

  useEffect(() => {
    if (selectedExamId) {
      if (demoActive) {
        setResults(demoStore.examResults.filter((r) => r.examId === selectedExamId));
        return;
      }
      fetchExamResults(selectedExamId).then(setResults);
    }
  }, [selectedExamId, demoActive, demoStore.examResults]);

  const currentExam = exams.find((e) => e.id === selectedExamId);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    if (!examForm.title.trim()) return toast.error('Examination title is required.');
    setSaving(true);
    try {
      const id = await saveExam(examForm);
      toast.success('Examination created.');
      setExamModal(false);
      setSelectedExamId(id);
      onRefresh();
    } catch (err) {
      toast.error(err.message || 'Could not create exam.');
    } finally {
      setSaving(false);
    }
  };

  const openEnterMarks = (stu) => {
    if (!currentExam) return;
    const existing = results.find((r) => r.studentId === stu.studentId);
    const initialMarks = (currentExam.subjects || []).map((subj) => {
      const prev = existing?.marks?.find((m) => m.subject === subj.name);
      return {
        subject: subj.name,
        maxMarks: Number(subj.maxMarks || 100),
        obtained: prev ? Number(prev.obtained) : 0
      };
    });
    setMarksModalStudent(stu);
    setMarksList(initialMarks);
    setRemarks(existing?.remarks || '');
    setPublishResult(existing ? Boolean(existing.isPublished) : true);
  };

  const handleSaveMarks = async (e) => {
    e.preventDefault();
    if (!currentExam || !marksModalStudent) return;
    const totalObtained = marksList.reduce((sum, m) => sum + Number(m.obtained || 0), 0);
    const totalMax = marksList.reduce((sum, m) => sum + Number(m.maxMarks || 0), 0);
    const percentage = totalMax > 0 ? ((totalObtained / totalMax) * 100).toFixed(1) : '0.0';
    const grade = calculateGrade(percentage);

    setSaving(true);
    try {
      await saveExamResult({
        examId: currentExam.id,
        examTitle: currentExam.title,
        studentId: marksModalStudent.studentId,
        studentName: marksModalStudent.studentName,
        program: marksModalStudent.program || currentExam.program || '',
        marks: marksList,
        totalObtained,
        totalMax,
        percentage,
        grade,
        remarks,
        isPublished: publishResult
      });
      toast.success(`Marks saved for ${marksModalStudent.studentName} (${percentage}%).`);
      setMarksModalStudent(null);
      fetchExamResults(currentExam.id).then(setResults);
    } catch (err) {
      toast.error(err.message || 'Failed to save marks.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadCard = async () => {
    try {
      await downloadElementAsPdf(
        reportRef.current,
        `ReportCard-${reportPreview.studentId}-${currentExam?.title || 'Exam'}.pdf`
      );
      toast.success('Report Card PDF downloaded.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>Examinations & Report Cards</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Create exams, configure subjects, enter marks, publish results, and print official report cards.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setExamModal(true)}>
          <Plus size={15} /> Create Examination
        </button>
      </div>

      {exams.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No Examinations Created Yet"
          description="Create an examination with subjects to begin entering marks and publishing report cards."
        />
      ) : (
        <>
          <div className="card" style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', padding: '1rem' }}>
            <label className="form-label" style={{ margin: 0 }}>Select Examination:</label>
            <select
              className="form-control"
              style={{ maxWidth: '340px' }}
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.title} ({ex.academicYear})
                </option>
              ))}
            </select>
            {currentExam && (
              <span className="badge badge-gold">
                Subjects: {(currentExam.subjects || []).map((s) => s.name).join(', ')}
              </span>
            )}
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Student Name</th>
                  <th>Program</th>
                  <th>Score</th>
                  <th>Grade</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((stu) => {
                  const res = results.find((r) => r.studentId === stu.studentId);
                  return (
                    <tr key={stu.studentId}>
                      <td><strong>{stu.studentId}</strong></td>
                      <td>{stu.studentName}</td>
                      <td>{stu.program || '—'}</td>
                      <td>
                        {res ? `${res.totalObtained}/${res.totalMax} (${res.percentage}%)` : 'Not Entered'}
                      </td>
                      <td>{res ? res.grade : '—'}</td>
                      <td>
                        {res ? (
                          <StatusBadge status={res.isPublished ? 'Published' : 'Inactive'} />
                        ) : (
                          'Pending'
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => openEnterMarks(stu)}>
                            <Award size={14} /> {res ? 'Edit Marks' : 'Enter Marks'}
                          </button>
                          {res && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => setReportPreview({ result: res, student: stu })}
                            >
                              <Printer size={14} /> Report Card
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Create Exam Modal */}
      {examModal && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>Create New Examination</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setExamModal(false)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleCreateExam} style={{ display: 'grid', gap: '1rem' }}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Exam Title *</label>
                  <input className="form-control" value={examForm.title} onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} placeholder="e.g., Half-Yearly Assessment 2026" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Program / Class (Optional)</label>
                  <select className="form-control" value={examForm.program} onChange={(e) => setExamForm({ ...examForm, program: e.target.value })}>
                    <option value="">All Programs</option>
                    {programs.map((p) => (
                      <option key={p.id} value={p.title}>{p.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <label className="form-label" style={{ margin: 0 }}>Subjects & Maximum Marks</label>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      setExamForm({
                        ...examForm,
                        subjects: [...examForm.subjects, { name: '', maxMarks: 100 }]
                      })
                    }
                  >
                    + Add Subject
                  </button>
                </div>
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {examForm.subjects.map((sub, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1.8fr 110px', gap: '0.5rem' }}>
                      <input
                        className="form-control"
                        placeholder="Subject Name"
                        value={sub.name}
                        onChange={(e) => {
                          const next = [...examForm.subjects];
                          next[idx].name = e.target.value;
                          setExamForm({ ...examForm, subjects: next });
                        }}
                        required
                      />
                      <input
                        type="number"
                        className="form-control"
                        value={sub.maxMarks}
                        onChange={(e) => {
                          const next = [...examForm.subjects];
                          next[idx].maxMarks = Number(e.target.value);
                          setExamForm({ ...examForm, subjects: next });
                        }}
                        required
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Creating...' : 'Create Examination'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Enter Marks Modal */}
      {marksModalStudent && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>
                Enter Marks — {marksModalStudent.studentName} ({marksModalStudent.studentId})
              </h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setMarksModalStudent(null)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSaveMarks} style={{ display: 'grid', gap: '1rem' }}>
              {marksList.map((m, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '0.75rem', alignItems: 'center' }}>
                  <strong>{m.subject} (Max: {m.maxMarks})</strong>
                  <input
                    type="number"
                    min={0}
                    max={m.maxMarks}
                    className="form-control"
                    value={m.obtained}
                    onChange={(e) => {
                      const next = [...marksList];
                      next[idx].obtained = Number(e.target.value);
                      setMarksList(next);
                    }}
                  />
                </div>
              ))}
              <div className="form-group">
                <label className="form-label">Teacher / Examiner Remarks</label>
                <input className="form-control" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <input type="checkbox" checked={publishResult} onChange={(e) => setPublishResult(e.target.checked)} />
                Publish Result immediately to Parent Dashboard
              </label>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save & Calculate Grade'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Printable Report Card Preview Modal */}
      {reportPreview && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-panel-lg">
            <div className="modal-header no-print">
              <h3 style={{ margin: 0 }}>Official Report Card</h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={handleDownloadCard}>
                  <Download size={14} /> Download PDF
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
                  <Printer size={14} /> Print
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setReportPreview(null)}>
                  <X size={15} />
                </button>
              </div>
            </div>
            <div ref={reportRef}>
              <PrintableReportCard result={reportPreview.result} student={reportPreview.student} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
