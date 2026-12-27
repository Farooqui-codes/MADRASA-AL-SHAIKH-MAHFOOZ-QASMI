import React, { useMemo, useState } from 'react';
import {
  UserPlus,
  Search,
  Edit,
  Trash2,
  Eye,
  Download,
  Upload,
  FileCheck,
  X
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';
import ConfirmDialog from '../common/ConfirmDialog';
import { useToast } from '../../contexts/ToastContext';
import { STUDENT_STATUSES } from '../../constants/institutionalData';
import {
  createOrUpdateStudent,
  deleteStudentRecord,
  uploadAuthorizedStudentDocument
} from '../../services/adminService';
import { exportRowsToCsv } from '../../utils/formatters';

const BLANK_STUDENT = {
  studentId: '',
  studentName: '',
  dob: '',
  gender: 'Male',
  bloodGroup: '',
  fatherName: '',
  motherName: '',
  guardianName: '',
  mobile: '',
  alternateMobile: '',
  email: '',
  address: '',
  city: 'Malegaon',
  state: 'Maharashtra',
  pinCode: '',
  program: '',
  assignedTeacherId: '',
  assignedTeacherName: '',
  status: 'Active',
  admissionDate: new Date().toISOString().slice(0, 10),
  completionDate: '',
  notes: ''
};

export default function AdminStudentsTab({
  students = [],
  programs = [],
  teachers = [],
  onRefresh
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [programFilter, setProgramFilter] = useState('All');
  const [page, setPage] = useState(1);
  const perPage = 10;

  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [form, setForm] = useState(BLANK_STUDENT);
  const [photoFile, setPhotoFile] = useState(null);
  const [saving, setSaving] = useState(false);

  const [viewStudent, setViewStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [docModalStudent, setDocModalStudent] = useState(null);
  const [docForm, setDocForm] = useState({ title: '', category: 'Bonafide Certificate', file: null, authorized: true });

  const toast = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      const matchesQ =
        !q ||
        s.studentName?.toLowerCase().includes(q) ||
        s.studentId?.toLowerCase().includes(q) ||
        s.fatherName?.toLowerCase().includes(q) ||
        s.mobile?.includes(q);
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
      const matchesProg = programFilter === 'All' || s.program === programFilter;
      return matchesQ && matchesStatus && matchesProg;
    });
  }, [students, search, statusFilter, programFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const openAdd = () => {
    setIsEdit(false);
    setForm({ ...BLANK_STUDENT, program: programs[0]?.title || '' });
    setPhotoFile(null);
    setModalOpen(true);
  };

  const openEdit = (stu) => {
    setIsEdit(true);
    setForm({ ...BLANK_STUDENT, ...stu });
    setPhotoFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.studentName.trim()) return toast.error('Student name is required.');
    setSaving(true);
    try {
      const selectedTeacher = teachers.find((t) => t.id === form.assignedTeacherId);
      const saved = await createOrUpdateStudent(
        {
          ...form,
          assignedTeacherName: selectedTeacher ? selectedTeacher.name : form.assignedTeacherName
        },
        photoFile,
        isEdit
      );
      toast.success(
        isEdit
          ? `Student ${saved.studentId} updated.`
          : `Student created with permanent ID ${saved.studentId}.`
      );
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(err.message || 'Could not save student record.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteStudentRecord(deleteTarget.studentId);
      toast.success(`Student ${deleteTarget.studentId} removed.`);
      setDeleteTarget(null);
      onRefresh();
    } catch (err) {
      toast.error(err.message || 'Failed to remove student.');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadDoc = async (e) => {
    e.preventDefault();
    if (!docForm.file || !docForm.title.trim()) {
      return toast.error('Document title and file are required.');
    }
    setSaving(true);
    try {
      await uploadAuthorizedStudentDocument(
        docModalStudent.studentId,
        docForm.title,
        docForm.category,
        docForm.file,
        docForm.authorized
      );
      toast.success('Document uploaded and authorized for parent download.');
      setDocModalStudent(null);
      setDocForm({ title: '', category: 'Bonafide Certificate', file: null, authorized: true });
    } catch (err) {
      toast.error(err.message || 'Upload failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    exportRowsToCsv(
      `MSMQ-Students-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Student ID', 'Name', 'Father Name', 'Program', 'Teacher', 'Mobile', 'Status', 'Admission Date'],
      filtered.map((s) => [
        s.studentId,
        s.studentName,
        s.fatherName,
        s.program,
        s.assignedTeacherName,
        s.mobile,
        s.status,
        s.admissionDate
      ])
    );
    toast.success('Student directory exported as CSV.');
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>Student Management</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Every student is assigned a unique permanent ID (MSMQ-2026-XXXX).
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleExportCsv}>
            <Download size={15} /> Export CSV
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
            <UserPlus size={15} /> Add Student
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', padding: '1rem' }}>
        <div style={{ flex: '1 1 240px', position: 'relative' }}>
          <input
            className="form-control"
            style={{ paddingLeft: '2.2rem' }}
            placeholder="Search by Student ID, name, father, or mobile..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
          <Search
            size={15}
            style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
        </div>
        <select
          className="form-control"
          style={{ flex: '1 1 170px' }}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Statuses</option>
          {STUDENT_STATUSES.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
        <select
          className="form-control"
          style={{ flex: '1 1 190px' }}
          value={programFilter}
          onChange={(e) => {
            setProgramFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Programs</option>
          {programs.map((p) => (
            <option key={p.id} value={p.title}>{p.title}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No Student Records Found"
          description="Add a new student directly or approve an online admission application to generate a permanent MSMQ Student ID."
          action={
            <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
              <UserPlus size={15} /> Add First Student
            </button>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student</th>
                <th>Father’s Name</th>
                <th>Program</th>
                <th>Teacher</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.map((stu) => (
                <tr key={stu.studentId}>
                  <td><strong>{stu.studentId}</strong></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                      {stu.photoUrl ? (
                        <img
                          src={stu.photoUrl}
                          alt={stu.studentName}
                          style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover' }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 34,
                            height: 34,
                            borderRadius: '50%',
                            background: 'var(--bg-subtle)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 700,
                            fontSize: '0.8rem'
                          }}
                        >
                          {stu.studentName?.slice(0, 1)}
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: 600 }}>{stu.studentName}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{stu.mobile}</div>
                      </div>
                    </div>
                  </td>
                  <td>{stu.fatherName || '—'}</td>
                  <td>{stu.program || '—'}</td>
                  <td>{stu.assignedTeacherName || 'Unassigned'}</td>
                  <td><StatusBadge status={stu.status} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      <button type="button" className="btn btn-outline btn-sm" title="View Profile" onClick={() => setViewStudent(stu)}>
                        <Eye size={14} />
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" title="Edit Student" onClick={() => openEdit(stu)}>
                        <Edit size={14} />
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" title="Upload Parent Document" onClick={() => setDocModalStudent(stu)}>
                        <FileCheck size={14} />
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" title="Delete Record" onClick={() => setDeleteTarget(stu)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', alignItems: 'center' }}>
          <button type="button" className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </button>
          <span style={{ fontSize: '0.85rem' }}>Page {page} of {totalPages}</span>
          <button type="button" className="btn btn-outline btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </button>
        </div>
      )}

      {/* Add/Edit Student Modal */}
      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-panel-lg">
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>
                {isEdit ? `Edit Student — ${form.studentId}` : 'Register New Student'}
              </h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSave} className="form-grid">
              <div className="form-group">
                <label className="form-label">Student Full Name *</label>
                <input className="form-control" value={form.studentName} onChange={(e) => setForm({ ...form, studentName: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Father’s Name</label>
                <input className="form-control" value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Mother’s Name</label>
                <input className="form-control" value={form.motherName} onChange={(e) => setForm({ ...form, motherName: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Date of Birth</label>
                <input type="date" className="form-control" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select className="form-control" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input className="form-control" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Course / Program</label>
                {programs.length > 0 ? (
                  <select className="form-control" value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })}>
                    <option value="">Select Program</option>
                    {programs.map((p) => (
                      <option key={p.id} value={p.title}>{p.title}</option>
                    ))}
                  </select>
                ) : (
                  <input className="form-control" value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} placeholder="e.g., Hifz-ul-Quran" />
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Assign Teacher</label>
                <select className="form-control" value={form.assignedTeacherId} onChange={(e) => setForm({ ...form, assignedTeacherId: e.target.value })}>
                  <option value="">Select Teacher</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Student Status</label>
                <select className="form-control" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {STUDENT_STATUSES.map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Student Photograph</label>
                <input type="file" accept="image/*" className="form-control" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} />
              </div>
              <div className="form-group full-width">
                <label className="form-label">Address</label>
                <input className="form-control" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="form-group full-width" style={{ display: 'flex', justifyContent: 'flex-end', flexDirection: 'row', gap: '0.75rem' }}>
                <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : isEdit ? 'Update Student' : 'Create & Generate ID'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Student Profile Modal */}
      {viewStudent && (
        <div className="modal-backdrop" onClick={() => setViewStudent(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>Student Profile — {viewStudent.studentId}</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setViewStudent(null)}>
                <X size={15} />
              </button>
            </div>
            <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'center', marginBottom: '1.25rem' }}>
              {viewStudent.photoUrl && (
                <img
                  src={viewStudent.photoUrl}
                  alt={viewStudent.studentName}
                  style={{ width: 84, height: 96, objectFit: 'cover', borderRadius: '10px', border: '1px solid var(--border-gold)' }}
                />
              )}
              <div>
                <h2 style={{ margin: 0 }}>{viewStudent.studentName}</h2>
                <p style={{ margin: '0.2rem 0', color: 'var(--text-secondary)' }}>
                  {viewStudent.program || 'Unassigned Program'}
                </p>
                <StatusBadge status={viewStudent.status} />
              </div>
            </div>
            <div className="form-grid" style={{ fontSize: '0.9rem' }}>
              <div><strong>Father:</strong> {viewStudent.fatherName || '—'}</div>
              <div><strong>Mother:</strong> {viewStudent.motherName || '—'}</div>
              <div><strong>Mobile:</strong> {viewStudent.mobile || '—'}</div>
              <div><strong>DOB:</strong> {viewStudent.dob || '—'}</div>
              <div><strong>Assigned Teacher:</strong> {viewStudent.assignedTeacherName || '—'}</div>
              <div><strong>Admission Date:</strong> {viewStudent.admissionDate || '—'}</div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong>Address:</strong> {viewStudent.address}, {viewStudent.city}, {viewStudent.state} {viewStudent.pinCode}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Authorized Document for Parent */}
      {docModalStudent && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>Authorize Document ({docModalStudent.studentId})</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setDocModalStudent(null)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleUploadDoc} style={{ display: 'grid', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Document Title *</label>
                <input
                  className="form-control"
                  value={docForm.title}
                  onChange={(e) => setDocForm({ ...docForm, title: e.target.value })}
                  placeholder="e.g., Bonafide Certificate 2026"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-control"
                  value={docForm.category}
                  onChange={(e) => setDocForm({ ...docForm, category: e.target.value })}
                >
                  <option value="Bonafide Certificate">Bonafide Certificate</option>
                  <option value="Admission Confirmation">Admission Confirmation</option>
                  <option value="Fee Receipt">Fee Receipt</option>
                  <option value="Transfer Certificate">Transfer Certificate</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">File (PDF or Image, max 5MB) *</label>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="form-control"
                  onChange={(e) => setDocForm({ ...docForm, file: e.target.files?.[0] || null })}
                  required
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem' }}>
                <input
                  type="checkbox"
                  checked={docForm.authorized}
                  onChange={(e) => setDocForm({ ...docForm, authorized: e.target.checked })}
                />
                Allow Parent to view & download in Parent Dashboard
              </label>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Upload size={15} /> {saving ? 'Uploading...' : 'Upload Document'}
              </button>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Student Record"
        message={`Are you sure you want to permanently delete ${deleteTarget?.studentName} (${deleteTarget?.studentId})? You may alternatively edit their status to Inactive or Transferred to preserve history.`}
        confirmLabel="Delete Permanently"
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
