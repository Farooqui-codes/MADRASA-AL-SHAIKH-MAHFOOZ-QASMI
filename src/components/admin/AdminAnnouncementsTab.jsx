import React, { useState } from 'react';
import { Megaphone, Plus, Trash2, Edit, X } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { useToast } from '../../contexts/ToastContext';
import { useDemo } from '../../contexts/DemoContext';
import { ANNOUNCEMENT_CATEGORIES } from '../../constants/institutionalData';
import { saveAnnouncement, deleteAnnouncement } from '../../services/adminService';
import { formatDate } from '../../utils/formatters';

const BLANK_ANN = {
  title: '',
  category: 'Notice',
  content: '',
  audience: 'all',
  eventDate: '',
  isPinned: false
};

export default function AdminAnnouncementsTab({ announcements = [], onRefresh }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(BLANK_ANN);
  const [saving, setSaving] = useState(false);
  const { demoActive, setDemoStore } = useDemo();
  const toast = useToast();

  const openAdd = () => {
    setEditId(null);
    setForm(BLANK_ANN);
    setModalOpen(true);
  };

  const openEdit = (ann) => {
    setEditId(ann.id);
    setForm({ ...BLANK_ANN, ...ann });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      return toast.error('Title and announcement content are required.');
    }
    if (demoActive) {
      setDemoStore((prev) => {
        if (editId) {
          return {
            ...prev,
            announcements: prev.announcements.map((a) =>
              a.id === editId ? { ...a, ...form } : a
            )
          };
        }
        return {
          ...prev,
          announcements: [
            {
              ...form,
              id: `demo-ann-${Date.now()}`,
              createdAt: { seconds: Math.floor(Date.now() / 1000) }
            },
            ...prev.announcements
          ]
        };
      });
      toast.success('Demo Mode: Announcement saved.');
      setModalOpen(false);
      return;
    }
    setSaving(true);
    try {
      await saveAnnouncement(form, editId);
      toast.success('Announcement saved.');
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (demoActive) {
      setDemoStore((prev) => ({
        ...prev,
        announcements: prev.announcements.filter((a) => a.id !== id)
      }));
      toast.success('Demo Mode: Announcement deleted.');
      return;
    }
    try {
      await deleteAnnouncement(id);
      toast.success('Announcement deleted.');
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>Announcements & Circulars</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Publish admission notices, holidays, exam schedules, and events to Homepage and Parent Portal.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
          <Plus size={15} /> Post Announcement
        </button>
      </div>

      {announcements.length === 0 ? (
        <EmptyState icon={Megaphone} title="No Announcements Yet" description="Post notices for visitors and parents." />
      ) : (
        <div style={{ display: 'grid', gap: '0.9rem' }}>
          {announcements.map((a) => (
            <div key={a.id} className="card card-gold" style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.4rem' }}>
                  <span className="badge badge-gold">{a.category}</span>
                  <span className="badge badge-info">Audience: {a.audience}</span>
                  {a.isPinned && <span className="badge badge-success">Pinned</span>}
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {a.eventDate || formatDate(a.createdAt)}
                  </span>
                </div>
                <h3 style={{ margin: '0 0 0.3rem', fontSize: '1.25rem' }}>{a.title}</h3>
                <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{a.content}</p>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'flex-start' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(a)}>
                  <Edit size={14} />
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(a.id)}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>{editId ? 'Edit Announcement' : 'New Announcement'}</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-grid-3">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-control" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                    {ANNOUNCEMENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Audience</label>
                  <select className="form-control" value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
                    <option value="all">Public + Parents</option>
                    <option value="public">Public Homepage Only</option>
                    <option value="parents">Authenticated Parents Only</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Event / Notice Date</label>
                  <input type="date" className="form-control" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Content *</label>
                <textarea rows={4} className="form-control" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <input type="checkbox" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} />
                Pin announcement
              </label>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Publishing...' : 'Save Announcement'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
