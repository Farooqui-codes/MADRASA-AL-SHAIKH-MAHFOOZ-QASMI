import React, { useState } from 'react';
import { Shield, KeyRound, UserPlus, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { changeCurrentPassword, updateOwnProfile } from '../../services/authService';
import { createUserAccountByAdmin } from '../../services/adminService';

export default function AdminSettingsTab({ onSyncStats, syncing }) {
  const { profile, user, refreshProfile } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(profile?.name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [newAdmin, setNewAdmin] = useState({ name: '', email: '', password: '', role: 'admin' });
  const [saving, setSaving] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateOwnProfile(user.uid, { name, phone });
      await refreshProfile();
      toast.success('Admin profile updated.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.next.length < 6) return toast.error('New password must be at least 6 characters.');
    if (passwords.next !== passwords.confirm) return toast.error('Passwords do not match.');
    setSaving(true);
    try {
      await changeCurrentPassword(passwords.current, passwords.next);
      toast.success('Password updated successfully.');
      setPasswords({ current: '', next: '', confirm: '' });
    } catch (err) {
      toast.error(err.message || 'Could not update password.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateStaffAccount = async (e) => {
    e.preventDefault();
    if (newAdmin.password.length < 6) return toast.error('Password must be 6+ characters.');
    setSaving(true);
    try {
      await createUserAccountByAdmin(newAdmin);
      toast.success(`New ${newAdmin.role} account created for ${newAdmin.email}.`);
      setNewAdmin({ name: '', email: '', password: '', role: 'admin' });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>Admin Settings & Security</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
          Manage your administrator profile, password security, staff accounts, and database stats synchronization.
        </p>
      </div>

      <div className="form-grid">
        <form onSubmit={handleProfileSave} className="card card-gold" style={{ display: 'grid', gap: '0.9rem' }}>
          <h3 style={{ margin: 0 }}>Admin Profile</h3>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-control" value={profile?.email || user?.email || ''} disabled />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            Update Profile
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="card card-gold" style={{ display: 'grid', gap: '0.9rem' }}>
          <h3 style={{ margin: 0 }}><KeyRound size={17} /> Change Password</h3>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input type="password" className="form-control" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">New Password</label>
            <input type="password" className="form-control" value={passwords.next} onChange={(e) => setPasswords({ ...passwords, next: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input type="password" className="form-control" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} required />
          </div>
          <button type="submit" className="btn btn-navy btn-sm" disabled={saving}>
            Update Password
          </button>
        </form>
      </div>

      <div className="form-grid">
        <form onSubmit={handleCreateStaffAccount} className="card card-gold" style={{ display: 'grid', gap: '0.9rem' }}>
          <h3 style={{ margin: 0 }}><UserPlus size={17} /> Provision Staff Account (Admin / Teacher)</h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Name</label>
              <input className="form-control" value={newAdmin.name} onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-control" value={newAdmin.role} onChange={(e) => setNewAdmin({ ...newAdmin, role: e.target.value })}>
                <option value="admin">Admin</option>
                <option value="teacher">Teacher</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={newAdmin.email} onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">Temporary Password</label>
              <input type="password" className="form-control" value={newAdmin.password} onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })} required />
            </div>
          </div>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            Create Staff Account
          </button>
        </form>

        <div className="card card-gold" style={{ display: 'grid', gap: '0.85rem' }}>
          <h3 style={{ margin: 0 }}><Shield size={17} /> Role Permissions & Database Sync</h3>
          <ul style={{ margin: 0, paddingLeft: '1.1rem', color: 'var(--text-secondary)', fontSize: '0.86rem', display: 'grid', gap: '0.4rem' }}>
            <li><strong>Admin:</strong> Full access to admissions, student IDs, progress, exams, videos, content, and settings.</li>
            <li><strong>Teacher:</strong> Scoped access to assigned classes for attendance, progress, and exam marks.</li>
            <li><strong>Parent:</strong> Strict read-only access strictly to linked child Student IDs via Firestore rules.</li>
          </ul>
          <button type="button" className="btn btn-outline btn-sm" onClick={onSyncStats} disabled={syncing}>
            <RefreshCw size={15} /> {syncing ? 'Syncing...' : 'Recalculate Live Homepage Statistics'}
          </button>
        </div>
      </div>
    </div>
  );
}
