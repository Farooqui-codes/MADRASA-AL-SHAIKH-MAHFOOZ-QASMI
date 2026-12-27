import React, { useState } from 'react';
import { BookOpenCheck, Plus, Edit, Trash2, X } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { useToast } from '../../contexts/ToastContext';
import { PROGRESS_CURRICULUM_DEFAULTS } from '../../constants/institutionalData';
import { saveStudentProgress, deleteProgressRecord } from '../../services/adminService';
import { formatDate } from '../../utils/formatters';

const BLANK_PROGRESS = {
  studentId: '',
  term: 'Term 1 — 2026',
  academicPerformance: 80,
  quranReading: '',
  currentSurah: '',
  currentPara: '',
  memorizationStatus: '',
  revisionStatus: '',
  islamicStudies: '',
  arabicLearning: '',
  achievements: '',
  areasForImprovement: '',
  teacherRemarks: '',
  categories: PROGRESS_CURRICULUM_DEFAULTS.map((c) => ({ label: c.label, score: 80, remarks: '' }))
};

export default function AdminProgressTab({
  students = [],
  progressList = [],
  onRefresh,
  editorName = 'Admin'
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(BLANK_PROGRESS);
  const [filterStudent, setFilterStudent] = useState('All');
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const openAdd = () => {
    setEditId(null);
    setForm({ ...BLANK_PROGRESS, studentId: students[0]?.studentId || '' });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditId(item.id);
    setForm({
      ...BLANK_PROGRESS,
      ...item,
      categories: item.categories?.length ? item.categories : BLANK_PROGRESS.categories
    });
    setModalOpen(true);
  };

  const updateCat = (idx, field, val) => {
    const next = [...form.categories];
    next[idx] = { ...next[idx], [field]: val };
    setForm({ ...form, categories: next });
  };

  const addCustomCategory = () => {
    setForm({
      ...form,
      categories: [...form.categories, { label: 'New Curriculum Subject', score: 75, remarks: '' }]
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const stu = students.find((s) => s.studentId === form.studentId);
    if (!stu) return toast.error('Please select a valid student.');
    setSaving(true);
    try {
      await saveStudentProgress(
        {
          ...form,
          studentName: stu.studentName,
          program: stu.program || '',
          updatedBy: editorName
        },
        editId
      );
      toast.success(`Progress profile saved for ${stu.studentName}.`);
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(err.message || 'Failed to save progress.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteProgressRecord(id);
      toast.success('Progress record deleted.');
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const visible = progressList.filter((p) =>
    filterStudent === 'All' ? true : p.studentId === filterStudent
  );

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>Student Progress & Quran / Hifz Tracking</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Configure curriculum categories, Quran & Hifz milestones, Arabic, Islamic studies, and remarks.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={openAdd} disabled={students.length === 0}>
          <Plus size={15} /> Add Progress Update
        </button>
      </div>

      <div className="card" style={{ padding: '0.9rem 1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <label className="form-label" style={{ margin: 0 }}>Filter by Student:</label>
        <select className="form-control" style={{ maxWidth: '300px' }} value={filterStudent} onChange={(e) => setFilterStudent(e.target.value)}>
          <option value="All">All Students</option>
          {students.map((s) => (
            <option key={s.studentId} value={s.studentId}>
              {s.studentId} — {s.studentName}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={BookOpenCheck}
          title="No Progress Profiles Recorded Yet"
          description="Create progress updates for enrolled students covering Quran, Hifz, Arabic, and Islamic studies."
        />
      ) : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {visible.map((p) => (
            <div key={p.id} className="card card-gold">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
                <div>
                  <span className="badge badge-gold">{p.studentId}</span>
                  <h3 style={{ margin: '0.35rem 0 0.1rem', fontSize: '1.3rem' }}>{p.studentName}</h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {p.program} • {p.term} • Updated {formatDate(p.updatedAt)} by {p.updatedBy || 'Admin'}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'flex-start' }}>
                  <span className="badge badge-success">Overall: {p.academicPerformance || 0}%</span>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(p)}>
                    <Edit size={14} /> Edit
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="form-grid-3" style={{ fontSize: '0.86rem', marginBottom: '0.85rem' }}>
                <div><strong>Current Surah:</strong> {p.currentSurah || '—'}</div>
                <div><strong>Current Para:</strong> {p.currentPara || '—'}</div>
                <div><strong>Memorization:</strong> {p.memorizationStatus || '—'}</div>
                <div><strong>Revision (Murajaah):</strong> {p.revisionStatus || '—'}</div>
                <div><strong>Islamic Studies:</strong> {p.islamicStudies || '—'}</div>
                <div><strong>Arabic Learning:</strong> {p.arabicLearning || '—'}</div>
              </div>

              {p.teacherRemarks && (
                <div style={{ background: 'var(--bg-subtle)', padding: '0.7rem 0.9rem', borderRadius: '8px', fontSize: '0.86rem' }}>
                  <strong>Teacher Remarks:</strong> {p.teacherRemarks}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-panel-lg">
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>{editId ? 'Update Student Progress' : 'New Student Progress Update'}</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSave} className="form-grid">
              <div className="form-group">
                <label className="form-label">Student *</label>
                <select
                  className="form-control"
                  value={form.studentId}
                  onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                  disabled={Boolean(editId)}
                  required
                >
                  {students.map((s) => (
                    <option key={s.studentId} value={s.studentId}>
                      {s.studentId} — {s.studentName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Academic Term / Month</label>
                <input className="form-control" value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Overall Academic Performance (%)</label>
                <input type="number" min={0} max={100} className="form-control" value={form.academicPerformance} onChange={(e) => setForm({ ...form, academicPerformance: Number(e.target.value) })} />
              </div>
              <div className="form-group">
                <label className="form-label">Quran Reading (Nazira / Tajweed)</label>
                <input className="form-control" value={form.quranReading} onChange={(e) => setForm({ ...form, quranReading: e.target.value })} placeholder="e.g., Fluent with Makharij" />
              </div>
              <div className="form-group">
                <label className="form-label">Current Surah (Hifz / Nazira)</label>
                <input className="form-control" value={form.currentSurah} onChange={(e) => setForm({ ...form, currentSurah: e.target.value })} placeholder="e.g., Surah Al-Mulk" />
              </div>
              <div className="form-group">
                <label className="form-label">Current Para (Juz)</label>
                <input className="form-control" value={form.currentPara} onChange={(e) => setForm({ ...form, currentPara: e.target.value })} placeholder="e.g., Para 15" />
              </div>
              <div className="form-group">
                <label className="form-label">Hifz Memorization Status</label>
                <input className="form-control" value={form.memorizationStatus} onChange={(e) => setForm({ ...form, memorizationStatus: e.target.value })} placeholder="e.g., 14 Paras Completed" />
              </div>
              <div className="form-group">
                <label className="form-label">Revision (Murajaah / Daur) Status</label>
                <input className="form-control" value={form.revisionStatus} onChange={(e) => setForm({ ...form, revisionStatus: e.target.value })} placeholder="e.g., Strong daily Manzil" />
              </div>
              <div className="form-group">
                <label className="form-label">Islamic Studies Summary</label>
                <input className="form-control" value={form.islamicStudies} onChange={(e) => setForm({ ...form, islamicStudies: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Arabic Learning Summary</label>
                <input className="form-control" value={form.arabicLearning} onChange={(e) => setForm({ ...form, arabicLearning: e.target.value })} />
              </div>

              {/* Configurable Curriculum Categories */}
              <div className="form-group full-width">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <label className="form-label" style={{ margin: 0 }}>Configurable Curriculum Scores</label>
                  <button type="button" className="btn btn-outline btn-sm" onClick={addCustomCategory}>
                    + Add Category
                  </button>
                </div>
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {form.categories.map((c, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1.5fr 90px 1.3fr', gap: '0.5rem' }}>
                      <input className="form-control" value={c.label} onChange={(e) => updateCat(idx, 'label', e.target.value)} />
                      <input type="number" min={0} max={100} className="form-control" value={c.score} onChange={(e) => updateCat(idx, 'score', Number(e.target.value))} />
                      <input className="form-control" placeholder="Remarks" value={c.remarks} onChange={(e) => updateCat(idx, 'remarks', e.target.value)} />
                    </div>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Achievements</label>
                <input className="form-control" value={form.achievements} onChange={(e) => setForm({ ...form, achievements: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Areas Requiring Improvement</label>
                <input className="form-control" value={form.areasForImprovement} onChange={(e) => setForm({ ...form, areasForImprovement: e.target.value })} />
              </div>
              <div className="form-group full-width">
                <label className="form-label">Teacher Remarks</label>
                <textarea rows={2} className="form-control" value={form.teacherRemarks} onChange={(e) => setForm({ ...form, teacherRemarks: e.target.value })} />
              </div>

              <div className="form-group full-width" style={{ display: 'flex', justifyContent: 'flex-end', flexDirection: 'row', gap: '0.75rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Progress Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
