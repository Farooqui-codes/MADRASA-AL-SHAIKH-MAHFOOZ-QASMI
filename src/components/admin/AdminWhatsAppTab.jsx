import React, { useMemo, useState } from 'react';
import {
  MessageCircle,
  Send,
  Users,
  CheckSquare,
  Square,
  ExternalLink,
  AlertCircle,
  History,
  Sparkles,
  ShieldCheck,
  FlaskConical
} from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import { WHATSAPP_TEMPLATES } from '../../demo/demoData';
import {
  buildWhatsAppChatLink,
  dispatchProductionWhatsAppBroadcast,
  isWhatsAppCloudConfigured
} from '../../services/whatsappService';
import { formatDateTime } from '../../utils/formatters';

export default function AdminWhatsAppTab({
  parents = [],
  students = [],
  programs = [],
  history = [],
  isDemoMode = false,
  onDemoLogBroadcast = null,
  onRefresh = null
}) {
  const [targetScope, setTargetScope] = useState('all'); // 'all' | 'class' | 'custom'
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [selectedParentIds, setSelectedParentIds] = useState(() =>
    parents.filter((p) => p.whatsappOptIn !== false).map((p) => p.uid)
  );
  const [parentSearch, setParentSearch] = useState('');

  const [title, setTitle] = useState('Madrasa Important Circular');
  const [selectedTemplateId, setSelectedTemplateId] = useState(WHATSAPP_TEMPLATES[0].id);
  const [message, setMessage] = useState(WHATSAPP_TEMPLATES[0].body);
  const [sending, setSending] = useState(false);

  const toast = useToast();
  const { user } = useAuth();

  // Map each parent to their children's classes
  const parentsWithChildren = useMemo(() => {
    return parents.map((p) => {
      const kids = students.filter((s) => (p.linkedStudentIds || []).includes(s.studentId));
      const classes = Array.from(new Set(kids.map((k) => k.program).filter(Boolean)));
      return {
        ...p,
        kids,
        classes,
        optedIn: p.whatsappOptIn !== false
      };
    });
  }, [parents, students]);

  const filteredParents = useMemo(() => {
    const q = parentSearch.trim().toLowerCase();
    return parentsWithChildren.filter((p) => {
      const matchSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.phone?.includes(q) ||
        p.kids.some((k) => k.studentName?.toLowerCase().includes(q) || k.studentId?.toLowerCase().includes(q));
      const matchClass =
        targetScope !== 'class' ||
        selectedClasses.length === 0 ||
        p.classes.some((c) => selectedClasses.includes(c));
      return matchSearch && matchClass;
    });
  }, [parentsWithChildren, parentSearch, targetScope, selectedClasses]);

  // Active recipients respecting opt-in and scope
  const activeRecipients = useMemo(() => {
    return parentsWithChildren.filter((p) => {
      if (!p.optedIn || !p.phone) return false;
      if (targetScope === 'all') return true;
      if (targetScope === 'class') {
        return selectedClasses.length > 0 && p.classes.some((c) => selectedClasses.includes(c));
      }
      return selectedParentIds.includes(p.uid);
    });
  }, [parentsWithChildren, targetScope, selectedClasses, selectedParentIds]);

  const optedOutCount = parentsWithChildren.filter((p) => !p.optedIn).length;

  const handleApplyTemplate = (tplId) => {
    setSelectedTemplateId(tplId);
    const tpl = WHATSAPP_TEMPLATES.find((t) => t.id === tplId);
    if (tpl) {
      setMessage(tpl.body);
      setTitle(tpl.name);
    }
  };

  const toggleClass = (classTitle) => {
    setSelectedClasses((prev) =>
      prev.includes(classTitle) ? prev.filter((c) => c !== classTitle) : [...prev, classTitle]
    );
  };

  const toggleParent = (uid) => {
    setTargetScope('custom');
    setSelectedParentIds((prev) =>
      prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]
    );
  };

  const selectAllVisible = () => {
    setTargetScope('custom');
    setSelectedParentIds(filteredParents.filter((p) => p.optedIn).map((p) => p.uid));
  };

  const clearSelection = () => {
    setTargetScope('custom');
    setSelectedParentIds([]);
  };

  const handleBroadcastAction = async (e) => {
    e.preventDefault();
    if (!message.trim()) return toast.error('Please enter an announcement message.');
    if (activeRecipients.length === 0) {
      return toast.error('Select at least one opted-in parent with a valid phone number.');
    }

    // If in Demo Mode or Cloud API credentials are absent, NEVER fake delivery!
    if (isDemoMode || !isWhatsAppCloudConfigured) {
      const demoRecord = {
        id: `demo-wa-${Date.now()}`,
        title: title.trim() || 'Madrasa Announcement',
        targetSummary: `${targetScope === 'all' ? 'All Opted-In Parents' : targetScope === 'class' ? selectedClasses.join(', ') : 'Selected Parents'} (${activeRecipients.length} recipients)`,
        recipientCount: activeRecipients.length,
        mode: 'DEMO MODE (Preview & Individual Chat Links Only)',
        status: 'Demo Logged — Cloud API Not Connected',
        message,
        createdAt: new Date().toISOString(),
        recipients: activeRecipients.map((r) => ({
          uid: r.uid,
          name: r.name,
          phone: r.phone,
          deliveryStatus: 'Ready for Manual Chat Link'
        }))
      };
      if (onDemoLogBroadcast) {
        onDemoLogBroadcast(demoRecord);
      }
      toast.info(
        `Broadcast prepared in Demo Mode for ${activeRecipients.length} parents. Use the individual "Open WhatsApp Chat" buttons below or connect WhatsApp Business Cloud API for automated one-click delivery.`
      );
      return;
    }

    // Production Cloud API dispatch
    setSending(true);
    try {
      const authToken = user ? await user.getIdToken() : '';
      const tpl = WHATSAPP_TEMPLATES.find((t) => t.id === selectedTemplateId);
      const idempotencyKey = `msmq_${Date.now()}_${activeRecipients.length}`;
      await dispatchProductionWhatsAppBroadcast({
        title,
        message,
        templateName: tpl?.templateName || '',
        recipients: activeRecipients,
        idempotencyKey,
        authToken
      });
      toast.success(`Broadcast queued via WhatsApp Cloud API for ${activeRecipients.length} parents.`);
      if (onRefresh) onRefresh();
    } catch (err) {
      toast.error(err.message || 'Broadcast request failed.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>
            WhatsApp Parent Announcement System
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
            Select parents by class or individually, customize approved templates, preview messages,
            and dispatch via WhatsApp Business Cloud API (or test individual chats in Demo Mode).
          </p>
        </div>

        <span className={`badge ${isWhatsAppCloudConfigured && !isDemoMode ? 'badge-success' : 'badge-gold'}`}>
          {isWhatsAppCloudConfigured && !isDemoMode ? (
            <>
              <ShieldCheck size={14} /> Cloud API Connected
            </>
          ) : (
            <>
              <FlaskConical size={14} /> DEMO MODE (Cloud API Inactive)
            </>
          )}
        </span>
      </div>

      {/* Honest Demo Mode Explanation Banner */}
      {(!isWhatsAppCloudConfigured || isDemoMode) && (
        <div
          className="card"
          style={{
            background: 'linear-gradient(135deg, rgba(16,31,67,0.06), rgba(201,163,78,0.14))',
            borderLeft: '4px solid #C9A34E',
            display: 'flex',
            gap: '0.85rem',
            alignItems: 'flex-start'
          }}
        >
          <AlertCircle size={20} color="#9D7929" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--text-primary)' }}>
              WhatsApp Integration Status — Demo Mode Active:
            </strong>{' '}
            Standard browser <code>wa.me</code> links can only open one individual chat at a time and
            cannot automatically send bulk messages to multiple parents in one click. To enable true
            one-click automated broadcasts with real delivery receipts (<code>Sent / Delivered</code>),
            deploy the included server-side Meta WhatsApp Business Cloud API function in{' '}
            <code>functions/whatsappCloudApi.js</code> and configure{' '}
            <code>VITE_WHATSAPP_CLOUD_FUNCTION_URL</code>. No fake delivery statuses are ever shown.
          </div>
        </div>
      )}

      <div className="form-grid" style={{ alignItems: 'start' }}>
        {/* Left Column: Recipient Targeting */}
        <div className="card card-gold" style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1.25rem' }}>
              <Users size={17} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
              1. Select Recipients
            </h3>
            <span className="badge badge-success">
              {activeRecipients.length} Selected
            </span>
          </div>

          {/* Scope Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'All Registered Parents' },
              { id: 'class', label: 'Filter by Class' },
              { id: 'custom', label: 'Individual Selection' }
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                className={`btn btn-sm ${targetScope === s.id ? 'btn-navy' : 'btn-outline'}`}
                onClick={() => setTargetScope(s.id)}
              >
                {s.label}
              </button>
            ))}
          </div>

          {targetScope === 'class' && (
            <div style={{ padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-subtle)' }}>
              <div className="form-label" style={{ marginBottom: '0.45rem' }}>
                Select Target Program(s):
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {programs.map((prog) => (
                  <label
                    key={prog.id}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.84rem', cursor: 'pointer' }}
                  >
                    <input
                      type="checkbox"
                      checked={selectedClasses.includes(prog.title)}
                      onChange={() => toggleClass(prog.title)}
                    />
                    {prog.title}
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Search & Bulk Toggle */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              className="form-control"
              style={{ flex: '1 1 180px', padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
              placeholder="Search parent name, mobile, or child..."
              value={parentSearch}
              onChange={(e) => setParentSearch(e.target.value)}
            />
            <button type="button" className="btn btn-outline btn-sm" onClick={selectAllVisible}>
              Select All
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={clearSelection}>
              Clear
            </button>
          </div>

          {/* Parent List */}
          <div style={{ maxHeight: '300px', overflowY: 'auto', display: 'grid', gap: '0.5rem' }}>
            {filteredParents.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
                No parent contacts match the filter.
              </p>
            ) : (
              filteredParents.map((p) => {
                const isSelected = activeRecipients.some((r) => r.uid === p.uid);
                return (
                  <div
                    key={p.uid}
                    onClick={() => p.optedIn && toggleParent(p.uid)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.75rem',
                      padding: '0.65rem 0.8rem',
                      borderRadius: '8px',
                      border: `1px solid ${isSelected ? 'var(--gold)' : 'var(--border-color)'}`,
                      background: isSelected ? 'rgba(201,163,78,0.12)' : 'var(--bg-elevated)',
                      opacity: p.optedIn ? 1 : 0.55,
                      cursor: p.optedIn ? 'pointer' : 'not-allowed'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', minWidth: 0 }}>
                      {isSelected ? (
                        <CheckSquare size={17} color="#07583D" />
                      ) : (
                        <Square size={17} color="#6C778F" />
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{p.name}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                          {p.phone || 'No mobile'} •{' '}
                          {p.kids.map((k) => `${k.studentName} (${k.program})`).join(', ') || 'No linked student'}
                        </div>
                      </div>
                    </div>

                    {!p.optedIn ? (
                      <span className="badge badge-danger">Opted Out</span>
                    ) : (
                      <span className="badge badge-success">Opted In</span>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Respecting Parent Preferences: <strong>{optedOutCount}</strong> opted-out contact(s)
            automatically excluded.
          </div>
        </div>

        {/* Right Column: Compose, Templates & Live WhatsApp Preview */}
        <form onSubmit={handleBroadcastAction} className="card card-gold" style={{ display: 'grid', gap: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.25rem' }}>
            <Sparkles size={17} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            2. Compose & Preview Message
          </h3>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Announcement Title</label>
              <input
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Predefined Template</label>
              <select
                className="form-control"
                value={selectedTemplateId}
                onChange={(e) => handleApplyTemplate(e.target.value)}
              >
                {WHATSAPP_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Message Content</label>
            <textarea
              rows={6}
              className="form-control"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
            />
          </div>

          {/* Realistic WhatsApp Bubble Preview */}
          <div>
            <div className="form-label" style={{ marginBottom: '0.4rem' }}>
              WhatsApp Message Preview ({activeRecipients.length} Recipients)
            </div>
            <div
              style={{
                background: '#ECE5DD',
                padding: '1rem',
                borderRadius: '10px',
                border: '1px solid rgba(7,88,61,0.25)'
              }}
            >
              <div
                style={{
                  background: '#DCF8C6',
                  color: '#111B21',
                  padding: '0.85rem 1rem',
                  borderRadius: '10px 10px 0 10px',
                  maxWidth: '92%',
                  marginLeft: 'auto',
                  fontSize: '0.86rem',
                  whiteSpace: 'pre-wrap',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.12)'
                }}
              >
                {message}
                <div style={{ textAlign: 'right', fontSize: '0.7rem', color: '#5F6B7A', marginTop: '0.35rem' }}>
                  Madrasa Al Shaikh Mahfooz Qasmi • Preview ✓✓
                </div>
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={sending}>
            <Send size={16} />
            {sending
              ? 'Dispatching via Cloud API...'
              : isWhatsAppCloudConfigured && !isDemoMode
              ? `Send Broadcast to ${activeRecipients.length} Parents`
              : `Prepare Demo Broadcast (${activeRecipients.length} Parents)`}
          </button>
        </form>
      </div>

      {/* Individual Prefilled WhatsApp Chat Launcher (for Demo & Manual Verification) */}
      <div className="card card-gold">
        <h3 style={{ marginBottom: '0.35rem' }}>
          <MessageCircle size={18} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
          Selected Parent Recipients — Individual WhatsApp Chat Links
        </h3>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
          In Demo Mode (or when Cloud API is disconnected), open individual prefilled WhatsApp
          chats directly for each selected parent below.
        </p>

        {activeRecipients.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>No opted-in recipients selected.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Parent Name</th>
                  <th>Mobile</th>
                  <th>Linked Student(s)</th>
                  <th>Delivery Mode</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {activeRecipients.map((r) => {
                  const link = buildWhatsAppChatLink(r.phone, message);
                  return (
                    <tr key={r.uid}>
                      <td><strong>{r.name}</strong></td>
                      <td>{r.phone}</td>
                      <td>{r.kids.map((k) => `${k.studentName} (${k.studentId})`).join(', ') || '—'}</td>
                      <td>
                        <span className="badge badge-gold">
                          {isWhatsAppCloudConfigured && !isDemoMode ? 'Cloud API Ready' : 'Demo / Manual Chat'}
                        </span>
                      </td>
                      <td>
                        {link ? (
                          <a
                            href={link}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-primary btn-sm"
                          >
                            <ExternalLink size={13} /> Open WhatsApp Chat
                          </a>
                        ) : (
                          'Invalid phone'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Broadcast History */}
      <div className="card card-gold">
        <h3 style={{ marginBottom: '0.85rem' }}>
          <History size={18} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
          Announcement Broadcast History ({history.length})
        </h3>
        {history.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>No broadcasts logged yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Audience</th>
                  <th>Mode</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td><strong>{h.title}</strong></td>
                    <td>{h.targetSummary || `${h.recipientCount} parents`}</td>
                    <td>{h.mode}</td>
                    <td><span className="badge badge-info">{h.status}</span></td>
                    <td>{formatDateTime(h.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
