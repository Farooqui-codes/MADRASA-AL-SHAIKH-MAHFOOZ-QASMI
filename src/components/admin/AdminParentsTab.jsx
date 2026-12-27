import React, { useState } from 'react';
import { UserPlus, KeyRound, Link2, ShieldOff, ShieldCheck, X } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import StatusBadge from '../common/StatusBadge';
import { useToast } from '../../contexts/ToastContext';
import { createUserAccountByAdmin, updateUserAccountRecord } from '../../services/adminService';
import { requestPasswordReset } from '../../services/authService';

export default function AdminParentsTab({ parents = [], students = [], onRefresh }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [linkModalParent, setLinkModalParent] = useState(null);
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', linkedStudentIds: [] });
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const toggleStudentInCreate = (sid) => {
    setForm((prev) => ({
      ...prev,
      linkedStudentIds: prev.linkedStudentIds.includes(sid)
        ? prev.linkedStudentIds.filter((id) => id !== sid)
        : [...prev.linkedStudentIds, sid]
    }));
  };

  const handleCreateParent = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters.');
    setSaving(true);
    try {
      await createUserAccountByAdmin({ ...form, role: 'parent' });
      toast.success(`Parent account created for ${form.name}.`);
      setModalOpen(false);
      setForm({ name: '', email: '', phone: '', password: '', linkedStudentIds: [] });
      onRefresh();
    } catch (err) {
      toast.error(err.message || 'Could not create parent account.');
    } finally {
      setSaving(false);
    }
  };

  const openLinkModal = (parent) => {
    setLinkModalParent(parent);
    setSelectedStudentIds(parent.linkedStudentIds || []);
  };

  const handleSaveLinks = async () => {
    setSaving(true);
    try {
      await updateUserAccountRecord(linkModalParent.uid, { linkedStudentIds: selectedStudentIds });
      toast.success('Linked student IDs updated.');
      setLinkModalParent(null);
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (p) => {
    try {
      await updateUserAccountRecord(p.uid, { active: p.active === false });
      toast.success(p.active === false ? 'Parent account activated.' : 'Parent account deactivated.');
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleSendReset = async (email) => {
    try {
      await requestPasswordReset(email);
      toast.success(`Password reset email sent to ${email}.`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>Parent Account Management</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Provision parent login accounts and link one or multiple children by Student ID.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalOpen(true)}>
          <UserPlus size={15} /> Create Parent Account
        </button>
      </div>

      {parents.length === 0 ? (
        <EmptyState
          title="No Parent Accounts Created Yet"
          description="Create secure parent portal accounts and link them to their children’s MSMQ Student IDs."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Parent Name</th>
                <th>Email & Phone</th>
                <th>Linked Children (Student IDs)</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {parents.map((p) => (
                <tr key={p.uid}>
                  <td><strong>{p.name}</strong></td>
                  <td>
                    <div>{p.email}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{p.phone || '—'}</div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                      {(p.linkedStudentIds || []).length === 0 ? (
                        <span style={{ color: 'var(--text-muted)' }}>None linked</span>
                      ) : (
                        p.linkedStudentIds.map((sid) => (
                          <span key={sid} className="badge badge-gold">{sid}</span>
                        ))
                      )}
                    </div>
                  </td>
                  <td><StatusBadge status={p.active === false ? 'Inactive' : 'Active'} /></td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => openLinkModal(p)}>
                        <Link2 size={14} /> Link Students
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleSendReset(p.email)} title="Send Password Reset Email">
                        <KeyRound size={14} /> Reset
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm ${p.active === false ? 'btn-primary' : 'btn-danger'}`}
                        onClick={() => handleToggleActive(p)}
                      >
                        {p.active === false ? <ShieldCheck size={14} /> : <ShieldOff size={14} />}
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
              <h3 style={{ margin: 0 }}>Create Parent Portal Account</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleCreateParent} style={{ display: 'grid', gap: '1rem' }}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Parent Full Name *</label>
                  <input className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Mobile Number</label>
                  <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Login Email *</label>
                  <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Initial Password *</label>
                  <input type="password" className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={6} required />
                </div>
              </div>

              <div>
                <label className="form-label">Link Children (Select Student IDs)</label>
                <div style={{ maxHeight: '170px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '0.65rem', display: 'grid', gap: '0.4rem' }}>
                  {students.length === 0 ? (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>No students created yet.</span>
                  ) : (
                    students.map((s) => (
                      <label key={s.studentId} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem' }}>
                        <input
                          type="checkbox"
                          checked={form.linkedStudentIds.includes(s.studentId)}
                          onChange={() => toggleStudentInCreate(s.studentId)}
                        />
                        <strong>{s.studentId}</strong> — {s.studentName} ({s.program || 'No program'})
                      </label>
                    ))
                  )}
                </div>
              </div>

              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Provisioning Account...' : 'Create Parent Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {linkModalParent && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{ maxWidth: '520px' }}>
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>Link Students — {linkModalParent.name}</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setLinkModalParent(null)}>
                <X size={15} />
              </button>
            </div>
            <div style={{ maxHeight: '260px', overflowY: 'auto', display: 'grid', gap: '0.5rem', marginBottom: '1rem' }}>
              {students.map((s) => (
                <label key={s.studentId} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={selectedStudentIds.includes(s.studentId)}
                    onChange={() =>
                      setSelectedStudentIds((prev) =>
                        prev.includes(s.studentId)
                          ? prev.filter((id) => id !== s.studentId)
                          : [...prev, s.studentId]
                      )
                    }
                  />
                  <strong>{s.studentId}</strong> — {s.studentName}
                </label>
              ))}
            </div>
            <button type="button" className="btn btn-primary" onClick={handleSaveLinks} disabled={saving} style={{ width: '100%' }}>
              {saving ? 'Saving...' : 'Save Linked Students'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
