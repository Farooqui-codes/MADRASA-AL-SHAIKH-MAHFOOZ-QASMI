import React, { useState } from 'react';
import { GraduationCap, Plus, Edit, Trash2, KeyRound, X } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import StatusBadge from '../common/StatusBadge';
import { useToast } from '../../contexts/ToastContext';
import { saveTeacher, deleteTeacher, createUserAccountByAdmin } from '../../services/adminService';

const BLANK_TEACHER = {
  name: '',
  qualification: '',
  specialization: '',
  phone: '',
  email: '',
  assignedClasses: [],
  assignedSubjects: '',
  active: true
};

export default function AdminTeachersTab({ teachers = [], programs = [], onRefresh }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(BLANK_TEACHER);
  const [createPortalLogin, setCreatePortalLogin] = useState(false);
  const [portalPassword, setPortalPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const openAdd = () => {
    setEditId(null);
    setForm(BLANK_TEACHER);
    setCreatePortalLogin(false);
    setPortalPassword('');
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditId(t.id);
    setForm({
      ...BLANK_TEACHER,
      ...t,
      assignedSubjects: Array.isArray(t.assignedSubjects) ? t.assignedSubjects.join(', ') : ''
    });
    setCreatePortalLogin(false);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Teacher name is required.');
    setSaving(true);
    try {
      await saveTeacher(
        {
          ...form,
          assignedSubjects: form.assignedSubjects
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        },
        editId
      );

      if (!editId && createPortalLogin) {
        if (!form.email || portalPassword.length < 6) {
          toast.error('Teacher profile saved, but email & 6+ char password are required for login.');
        } else {
          await createUserAccountByAdmin({
            email: form.email,
            password: portalPassword,
            role: 'teacher',
            name: form.name,
            phone: form.phone,
            assignedClasses: form.assignedClasses
          });
          toast.success('Teacher profile & Teacher Portal login created!');
        }
      } else {
        toast.success('Teacher record saved.');
      }

      setModalOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(err.message || 'Could not save teacher.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTeacher(id);
      toast.success('Teacher removed.');
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>Teachers (Asatizah) Management</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Manage faculty profiles, class assignments, subjects, and Teacher Portal permissions.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
          <Plus size={15} /> Add Teacher
        </button>
      </div>

      {teachers.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No Teachers Added Yet"
          description="Add your Madrasa teachers (Asatizah) to assign them classes and display live faculty counts."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Teacher Name</th>
                <th>Qualification & Specialization</th>
                <th>Assigned Classes</th>
                <th>Subjects</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map((t) => (
                <tr key={t.id}>
                  <td><strong>{t.name}</strong></td>
                  <td>
                    <div>{t.qualification || '—'}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{t.specialization}</div>
                  </td>
                  <td>{(t.assignedClasses || []).join(', ') || '—'}</td>
                  <td>{(t.assignedSubjects || []).join(', ') || '—'}</td>
                  <td>
                    <div>{t.phone || '—'}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{t.email}</div>
                  </td>
                  <td><StatusBadge status={t.active === false ? 'Inactive' : 'Active'} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(t)}>
                        <Edit size={14} />
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(t.id)}>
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

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>{editId ? 'Edit Teacher' : 'Add New Teacher'}</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem' }}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Maulana / Qari / Hafiz..." required />
                </div>
                <div className="form-group">
                  <label className="form-label">Qualification</label>
                  <input className="form-control" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} placeholder="e.g., Qasmi, Fazil, Hafiz" />
                </div>
                <div className="form-group">
                  <label className="form-label">Specialization</label>
                  <input className="form-control" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} placeholder="e.g., Tajweed & Hifz" />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Assigned Subjects (comma-separated)</label>
                  <input className="form-control" value={form.assignedSubjects} onChange={(e) => setForm({ ...form, assignedSubjects: e.target.value })} placeholder="Quran, Fiqh, Arabic" />
                </div>
              </div>

              <div>
                <label className="form-label">Assign Programs / Classes</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                  {programs.map((p) => (
                    <label key={p.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
                      <input
                        type="checkbox"
                        checked={form.assignedClasses.includes(p.title)}
                        onChange={() =>
                          setForm((prev) => ({
                            ...prev,
                            assignedClasses: prev.assignedClasses.includes(p.title)
                              ? prev.assignedClasses.filter((c) => c !== p.title)
                              : [...prev.assignedClasses, p.title]
                          }))
                        }
                      />
                      {p.title}
                    </label>
                  ))}
                </div>
              </div>

              {!editId && (
                <div style={{ padding: '0.85rem', background: 'var(--bg-subtle)', borderRadius: '8px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', fontWeight: 600 }}>
                    <input type="checkbox" checked={createPortalLogin} onChange={(e) => setCreatePortalLogin(e.target.checked)} />
                    <KeyRound size={15} /> Also create Teacher Portal login account
                  </label>
                  {createPortalLogin && (
                    <input
                      type="password"
                      className="form-control"
                      style={{ marginTop: '0.6rem' }}
                      placeholder="Set Teacher Portal password (min 6 chars)"
                      value={portalPassword}
                      onChange={(e) => setPortalPassword(e.target.value)}
                    />
                  )}
                </div>
              )}

              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Teacher'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
