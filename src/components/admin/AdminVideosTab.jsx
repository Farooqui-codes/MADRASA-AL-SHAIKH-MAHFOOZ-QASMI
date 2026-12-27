import React, { useState } from 'react';
import { Video, Plus, Trash2, PlayCircle, Eye, EyeOff, X } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { useToast } from '../../contexts/ToastContext';
import { saveLearningVideo, deleteLearningVideo } from '../../services/adminService';
import { extractYouTubeId } from '../../utils/validators';

const BLANK_VIDEO = {
  title: '',
  description: '',
  videoUrl: '',
  targetType: 'student',
  studentId: '',
  program: '',
  publishedDate: new Date().toISOString().slice(0, 10),
  isPublished: true
};

export default function AdminVideosTab({
  videos = [],
  students = [],
  programs = [],
  onRefresh
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(BLANK_VIDEO);
  const [previewVideo, setPreviewVideo] = useState(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const openAdd = () => {
    setEditId(null);
    setForm({
      ...BLANK_VIDEO,
      studentId: students[0]?.studentId || '',
      program: programs[0]?.title || ''
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.videoUrl.trim()) {
      return toast.error('Video title and URL are required.');
    }
    setSaving(true);
    try {
      await saveLearningVideo(form, students, editId);
      toast.success('Private learning video saved.');
      setModalOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(err.message || 'Could not save video.');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (vid) => {
    try {
      await saveLearningVideo({ ...vid, isPublished: !vid.isPublished }, students, vid.id);
      toast.success(vid.isPublished ? 'Video unpublished.' : 'Video published to authorized parents.');
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteLearningVideo(id);
      toast.success('Video removed.');
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>Video Learning & Progress Videos</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Private student-specific or class-level recitation & educational videos (never exposed publicly).
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={openAdd}>
          <Plus size={15} /> Add Learning Video
        </button>
      </div>

      {videos.length === 0 ? (
        <EmptyState
          icon={Video}
          title="No Learning Videos Added Yet"
          description="Share private Hifz/Tajweed progress clips or educational lessons for authorized parents."
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 270px), 1fr))', gap: '1.15rem' }}>
          {videos.map((v) => {
            const ytId = v.youtubeId || extractYouTubeId(v.videoUrl);
            const thumb = v.thumbnailUrl || (ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : '');
            return (
              <div key={v.id} className="card card-gold" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div
                  style={{ position: 'relative', height: '168px', background: '#09142E', cursor: 'pointer' }}
                  onClick={() => setPreviewVideo(v)}
                >
                  {thumb ? (
                    <img src={thumb} alt={v.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : null}
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'rgba(9, 20, 46, 0.38)'
                    }}
                  >
                    <PlayCircle size={44} color="#FFFFFF" />
                  </div>
                </div>
                <div style={{ padding: '1rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge badge-gold">
                      {v.targetType === 'student'
                        ? `Student: ${v.studentId}`
                        : v.targetType === 'program'
                        ? `Class: ${v.program}`
                        : 'All Parents'}
                    </span>
                    <span className={`badge ${v.isPublished ? 'badge-success' : 'badge-warning'}`}>
                      {v.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <h4 style={{ margin: '0.2rem 0 0', fontSize: '1.1rem' }}>{v.title}</h4>
                  <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {v.description || 'No description'}
                  </p>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    Date: {v.publishedDate}
                  </div>
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: 'auto', paddingTop: '0.5rem' }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => handleTogglePublish(v)}>
                      {v.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                      {v.isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(v.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel">
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>Add Progress / Learning Video</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setModalOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Video Title *</label>
                <input className="form-control" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">YouTube Link or Video URL *</label>
                <input className="form-control" value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} placeholder="https://www.youtube.com/watch?v=..." required />
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Target Audience</label>
                  <select className="form-control" value={form.targetType} onChange={(e) => setForm({ ...form, targetType: e.target.value })}>
                    <option value="student">Specific Student Only</option>
                    <option value="program">Specific Class / Program</option>
                    <option value="all_parents">All Authenticated Parents</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Publication Date</label>
                  <input type="date" className="form-control" value={form.publishedDate} onChange={(e) => setForm({ ...form, publishedDate: e.target.value })} />
                </div>
              </div>

              {form.targetType === 'student' && (
                <div className="form-group">
                  <label className="form-label">Select Student *</label>
                  <select className="form-control" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required>
                    <option value="">Choose Student</option>
                    {students.map((s) => (
                      <option key={s.studentId} value={s.studentId}>
                        {s.studentId} — {s.studentName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {form.targetType === 'program' && (
                <div className="form-group">
                  <label className="form-label">Select Class / Program *</label>
                  <select className="form-control" value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} required>
                    <option value="">Choose Program</option>
                    {programs.map((p) => (
                      <option key={p.id} value={p.title}>{p.title}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea rows={3} className="form-control" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem' }}>
                <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} />
                Publish immediately to authorized parent(s)
              </label>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Video'}
              </button>
            </form>
          </div>
        </div>
      )}

      {previewVideo && (
        <div className="modal-backdrop" onClick={() => setPreviewVideo(null)}>
          <div className="modal-panel modal-panel-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>{previewVideo.title}</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setPreviewVideo(null)}>
                <X size={15} />
              </button>
            </div>
            {(previewVideo.youtubeId || extractYouTubeId(previewVideo.videoUrl)) ? (
              <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0 }}>
                <iframe
                  src={`https://www.youtube.com/embed/${previewVideo.youtubeId || extractYouTubeId(previewVideo.videoUrl)}`}
                  title={previewVideo.title}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, borderRadius: '10px' }}
                  allowFullScreen
                />
              </div>
            ) : (
              <video src={previewVideo.videoUrl} controls style={{ width: '100%', borderRadius: '10px' }} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
