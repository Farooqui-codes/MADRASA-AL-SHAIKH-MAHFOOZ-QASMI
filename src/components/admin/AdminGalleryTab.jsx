import React, { useState } from 'react';
import { Image as ImageIcon, Video, Trash2, Upload, X } from 'lucide-react';
import EmptyState from '../common/EmptyState';
import { useToast } from '../../contexts/ToastContext';
import { uploadGalleryMedia, addGalleryVideo, deleteGalleryItem } from '../../services/adminService';

export default function AdminGalleryTab({ gallery = [], onRefresh }) {
  const [modalType, setModalType] = useState(null); // 'photo' | 'video' | null
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('Campus');
  const [file, setFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  const resetModal = () => {
    setModalType(null);
    setTitle('');
    setCaption('');
    setCategory('Campus');
    setFile(null);
    setVideoUrl('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim()) return toast.error('Title is required.');
    setSaving(true);
    try {
      if (modalType === 'photo') {
        if (!file) return toast.error('Please select an image file.');
        await uploadGalleryMedia(file, { title, caption, category });
        toast.success('Photo uploaded to gallery.');
      } else {
        if (!videoUrl.trim()) return toast.error('Please enter a video URL.');
        await addGalleryVideo({ title, caption, category, url: videoUrl });
        toast.success('Video added to gallery.');
      }
      resetModal();
      onRefresh();
    } catch (err) {
      toast.error(err.message || 'Gallery upload failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    try {
      await deleteGalleryItem(item);
      toast.success('Gallery item removed.');
      onRefresh();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>Gallery Management</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Upload Madrasa campus photographs and public event videos.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setModalType('photo')}>
            <Upload size={15} /> Upload Photo
          </button>
          <button type="button" className="btn btn-gold btn-sm" onClick={() => setModalType('video')}>
            <Video size={15} /> Add Video Link
          </button>
        </div>
      </div>

      {gallery.length === 0 ? (
        <EmptyState icon={ImageIcon} title="Gallery is Empty" description="Upload photos or add event videos to display on the homepage." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))', gap: '1rem' }}>
          {gallery.map((item) => (
            <div key={item.id} className="card card-gold" style={{ padding: 0, overflow: 'hidden' }}>
              <img
                src={item.type === 'video' ? item.thumbnailUrl || '/images/madrasa-logo.png' : item.url}
                alt={item.title}
                style={{ width: '100%', height: '165px', objectFit: 'cover' }}
              />
              <div style={{ padding: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-gold">{item.type} • {item.category}</span>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(item)}>
                    <Trash2 size={13} />
                  </button>
                </div>
                <h4 style={{ margin: '0.45rem 0 0.2rem', fontSize: '1.05rem' }}>{item.title}</h4>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>{item.caption}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalType && (
        <div className="modal-backdrop">
          <div className="modal-panel" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3 style={{ margin: 0 }}>
                {modalType === 'photo' ? 'Upload Gallery Photo' : 'Add Gallery Video'}
              </h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={resetModal}>
                <X size={15} />
              </button>
            </div>
            <form onSubmit={handleSave} style={{ display: 'grid', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="form-control" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="Campus">Campus</option>
                  <option value="Events">Events & Jalsa</option>
                  <option value="Classes">Classes & Hifz</option>
                  <option value="Facilities">Facilities</option>
                </select>
              </div>
              {modalType === 'photo' ? (
                <div className="form-group">
                  <label className="form-label">Image File *</label>
                  <input type="file" accept="image/*" className="form-control" onChange={(e) => setFile(e.target.files?.[0] || null)} required />
                </div>
              ) : (
                <div className="form-group">
                  <label className="form-label">YouTube / Video URL *</label>
                  <input className="form-control" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." required />
                </div>
              )}
              <div className="form-group">
                <label className="form-label">Caption</label>
                <input className="form-control" value={caption} onChange={(e) => setCaption(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Uploading...' : 'Save to Gallery'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
