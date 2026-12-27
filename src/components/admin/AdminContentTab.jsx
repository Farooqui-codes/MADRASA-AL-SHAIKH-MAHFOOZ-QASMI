import React, { useEffect, useState } from 'react';
import { Save, Plus, Edit, Trash2, Mail, X } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { useToast } from '../../contexts/ToastContext';
import { DEFAULT_SITE_CONTENT } from '../../constants/institutionalData';
import {
  saveSiteContent,
  saveProgram,
  deleteProgram,
  markMessageStatus
} from '../../services/adminService';
import { formatDateTime } from '../../utils/formatters';

const BLANK_PROG = {
  title: '',
  arabicTitle: '',
  category: 'Quranic Studies',
  duration: '',
  eligibility: '',
  description: '',
  highlightsText: '',
  order: 1,
  isActive: true
};

export default function AdminContentTab({
  siteContent,
  programs = [],
  messages = [],
  onRefresh
}) {
  const [content, setContent] = useState(siteContent || DEFAULT_SITE_CONTENT);
  const [savingContent, setSavingContent] = useState(false);

  const [progModal, setProgModal] = useState(false);
  const [editProgId, setEditProgId] = useState(null);
  const [progForm, setProgForm] = useState(BLANK_PROG);
  const [savingProg, setSavingProg] = useState(false);

  const toast = useToast();

  useEffect(() => {
    if (siteContent) {
      setContent({
        ...DEFAULT_SITE_CONTENT,
        ...siteContent,
        hero: { ...DEFAULT_SITE_CONTENT.hero, ...(siteContent.hero || {}) },
        about: { ...DEFAULT_SITE_CONTENT.about, ...(siteContent.about || {}) },
        contact: { ...DEFAULT_SITE_CONTENT.contact, ...(siteContent.contact || {}) },
        social: { ...DEFAULT_SITE_CONTENT.social, ...(siteContent.social || {}) }
      });
    }
  }, [siteContent]);

  const handleSaveContent = async (e) => {
    e.preventDefault();
    setSavingContent(true);
    try {
      await saveSiteContent(content);
      toast.success('Website content saved and live on Homepage.');
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingContent(false);
    }
  };

  const openAddProg = () => {
    setEditProgId(null);
    setProgForm({ ...BLANK_PROG, order: programs.length + 1 });
    setProgModal(true);
  };

  const openEditProg = (p) => {
    setEditProgId(p.id);
    setProgForm({
      ...BLANK_PROG,
      ...p,
      highlightsText: Array.isArray(p.curriculumHighlights) ? p.curriculumHighlights.join('\n') : ''
    });
    setProgModal(true);
  };

  const handleSaveProg = async (e) => {
    e.preventDefault();
    if (!progForm.title.trim()) return toast.error('Program title is required.');
    setSavingProg(true);
    try {
      await saveProgram(
        {
          ...progForm,
          curriculumHighlights: progForm.highlightsText
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean)
        },
        editProgId
      );
      toast.success('Educational program saved.');
      setProgModal(false);
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProg(false);
    }
  };

  const handleDeleteProg = async (id) => {
    try {
      await deleteProgram(id);
      toast.success('Program deleted.');
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleMarkReplied = async (msg) => {
    try {
      await markMessageStatus(msg.id, msg.status === 'Replied' ? 'Unread' : 'Replied');
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.75rem' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>Website Content & Programs</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
          Edit Homepage texts, About section, Contact details, Educational Programs, and view Contact Enquiries.
        </p>
      </div>

      {/* Educational Programs CRUD */}
      <section className="card card-gold">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>Educational Programs</h3>
          <button type="button" className="btn btn-primary btn-sm" onClick={openAddProg}>
            <Plus size={15} /> Add Program
          </button>
        </div>

        {programs.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            No programs added yet. Add courses like Nazira Quran, Hifz-ul-Quran, Alimiyat, etc.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {programs.map((p) => (
              <div
                key={p.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.85rem 1rem',
                  borderRadius: '8px',
                  background: 'var(--bg-subtle)',
                  gap: '1rem'
                }}
              >
                <div>
                  <strong>{p.title}</strong>{' '}
                  <span className="badge badge-gold">{p.category}</span>{' '}
                  <StatusBadge status={p.isActive !== false ? 'Active' : 'Inactive'} />
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {p.duration} • {p.description?.slice(0, 90)}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditProg(p)}>
                    <Edit size={14} />
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteProg(p.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Site Content Form */}
      <form onSubmit={handleSaveContent} className="card card-gold" style={{ display: 'grid', gap: '1.25rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0 }}>Homepage, About & Contact Information</h3>
          <button type="submit" className="btn btn-primary btn-sm" disabled={savingContent}>
            <Save size={15} /> {savingContent ? 'Saving...' : 'Save Website Content'}
          </button>
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Hero Tagline</label>
            <input
              className="form-control"
              value={content.hero.tagline}
              onChange={(e) => setContent({ ...content, hero: { ...content.hero, tagline: e.target.value } })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Hero Subtitle</label>
            <input
              className="form-control"
              value={content.hero.subtitle}
              onChange={(e) => setContent({ ...content, hero: { ...content.hero, subtitle: e.target.value } })}
            />
          </div>
          <div className="form-group full-width">
            <label className="form-label">About Introduction</label>
            <textarea
              rows={2}
              className="form-control"
              value={content.about.intro}
              onChange={(e) => setContent({ ...content, about: { ...content.about, intro: e.target.value } })}
            />
          </div>
          <div className="form-group full-width">
            <label className="form-label">Madrasa History (Editable Placeholder until Final History Supplied)</label>
            <textarea
              rows={2}
              className="form-control"
              value={content.about.history}
              onChange={(e) => setContent({ ...content, about: { ...content.about, history: e.target.value } })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Vision</label>
            <textarea
              rows={2}
              className="form-control"
              value={content.about.vision}
              onChange={(e) => setContent({ ...content, about: { ...content.about, vision: e.target.value } })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Mission</label>
            <textarea
              rows={2}
              className="form-control"
              value={content.about.mission}
              onChange={(e) => setContent({ ...content, about: { ...content.about, mission: e.target.value } })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Educational Philosophy</label>
            <textarea
              rows={2}
              className="form-control"
              value={content.about.philosophy}
              onChange={(e) => setContent({ ...content, about: { ...content.about, philosophy: e.target.value } })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Teaching Methodology</label>
            <textarea
              rows={2}
              className="form-control"
              value={content.about.methodology}
              onChange={(e) => setContent({ ...content, about: { ...content.about, methodology: e.target.value } })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Campus Address Line 1</label>
            <input
              className="form-control"
              value={content.contact.addressLine1}
              onChange={(e) => setContent({ ...content, contact: { ...content.contact, addressLine1: e.target.value } })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Campus Address Line 2</label>
            <input
              className="form-control"
              value={content.contact.addressLine2}
              onChange={(e) => setContent({ ...content, contact: { ...content.contact, addressLine2: e.target.value } })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Official Phone</label>
            <input
              className="form-control"
              value={content.contact.phone}
              onChange={(e) => setContent({ ...content, contact: { ...content.contact, phone: e.target.value } })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">WhatsApp Number (with country code, e.g. +9198...)</label>
            <input
              className="form-control"
              value={content.contact.whatsapp}
              onChange={(e) => setContent({ ...content, contact: { ...content.contact, whatsapp: e.target.value } })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Official Email</label>
            <input
              className="form-control"
              value={content.contact.email}
              onChange={(e) => setContent({ ...content, contact: { ...content.contact, email: e.target.value } })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Google Maps Embed URL</label>
            <input
              className="form-control"
              value={content.contact.mapsEmbedUrl}
              onChange={(e) => setContent({ ...content, contact: { ...content.contact, mapsEmbedUrl: e.target.value } })}
            />
          </div>
        </div>
      </form>

      {/* Contact Enquiries Inbox */}
      <section className="card card-gold">
        <h3 style={{ marginBottom: '1rem' }}>
          <Mail size={18} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
          Contact & Parent Enquiries ({messages.length})
        </h3>
        {messages.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>No messages received yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>From</th>
                  <th>Subject & Message</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <strong>{m.name}</strong>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{m.phone} {m.email}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{m.subject}</div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{m.message}</div>
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>{formatDateTime(m.createdAt)}</td>
                    <td><StatusBadge status={m.status} /></td>
                    <td>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => handleMarkReplied(m)}>
                        {m.status === 'Replied' ? 'Mark Unread' : 'Mark Replied'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Program Modal */}
      {progModal && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>{editProgId ? 'Edit Program' : 'Add Educational Program'}</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setProgModal(false)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSaveProg} style={{ display: 'grid', gap: '1rem' }}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Program Title *</label>
                  <input className="form-control" value={progForm.title} onChange={(e) => setProgForm({ ...progForm, title: e.target.value })} placeholder="e.g., Hifz-ul-Quran" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Arabic Title (Optional)</label>
                  <input className="form-control arabic-text" value={progForm.arabicTitle} onChange={(e) => setProgForm({ ...progForm, arabicTitle: e.target.value })} placeholder="حفظ القرآن الكريم" />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <input className="form-control" value={progForm.category} onChange={(e) => setProgForm({ ...progForm, category: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration</label>
                  <input className="form-control" value={progForm.duration} onChange={(e) => setProgForm({ ...progForm, duration: e.target.value })} placeholder="e.g., 3 Years" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Eligibility</label>
                <input className="form-control" value={progForm.eligibility} onChange={(e) => setProgForm({ ...progForm, eligibility: e.target.value })} placeholder="e.g., Completed Nazira Quran" />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea rows={3} className="form-control" value={progForm.description} onChange={(e) => setProgForm({ ...progForm, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Curriculum Highlights (one per line)</label>
                <textarea rows={3} className="form-control" value={progForm.highlightsText} onChange={(e) => setProgForm({ ...progForm, highlightsText: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={savingProg}>
                {savingProg ? 'Saving...' : 'Save Program'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
