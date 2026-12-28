import React, { useMemo, useRef, useState } from 'react';
import {
  Search,
  Eye,
  CheckCircle,
  XCircle,
  FileWarning,
  Printer,
  Download,
  ExternalLink,
  X
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import EmptyState from '../common/EmptyState';
import PrintableAdmissionForm from '../common/PrintableAdmissionForm';
import { useToast } from '../../contexts/ToastContext';
import { useDemo } from '../../contexts/DemoContext';
import { ADMISSION_STATUSES } from '../../constants/institutionalData';
import {
  approveAdmissionAndConvert,
  updateAdmissionStatus
} from '../../services/adminService';
import { formatDate } from '../../utils/formatters';
import { downloadElementAsPdf } from '../../utils/pdfGenerator';

export default function AdminAdmissionsTab({
  admissions = [],
  teachers = [],
  onRefresh
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [remarks, setRemarks] = useState('');
  const [assignedTeacherId, setAssignedTeacherId] = useState('');
  const [processing, setProcessing] = useState(false);
  const printRef = useRef(null);

  const { demoActive, demoStore, setDemoStore } = useDemo();
  const toast = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return admissions.filter((a) => {
      const matchQ =
        !q ||
        a.applicationId?.toLowerCase().includes(q) ||
        a.studentName?.toLowerCase().includes(q) ||
        a.fatherName?.toLowerCase().includes(q) ||
        a.mobile?.includes(q);
      const matchStatus = statusFilter === 'All' || a.status === statusFilter;
      return matchQ && matchStatus;
    });
  }, [admissions, search, statusFilter]);

  const openReview = (app) => {
    setSelected(app);
    setRemarks(app.adminRemarks || '');
    setAssignedTeacherId('');
  };

  const handleStatusChange = async (status) => {
    if (!selected) return;
    if (demoActive) {
      setDemoStore((prev) => ({
        ...prev,
        admissions: prev.admissions.map((a) =>
          a.applicationId === selected.applicationId
            ? { ...a, status, adminRemarks: remarks }
            : a
        )
      }));
      setSelected({ ...selected, status, adminRemarks: remarks });
      toast.success(`Demo Mode: Application ${selected.applicationId} marked as ${status}.`);
      return;
    }
    setProcessing(true);
    try {
      await updateAdmissionStatus(selected.applicationId, status, remarks);
      toast.success(`Application ${selected.applicationId} marked as ${status}.`);
      setSelected({ ...selected, status, adminRemarks: remarks });
      onRefresh();
    } catch (err) {
      toast.error(err.message || 'Status update failed.');
    } finally {
      setProcessing(false);
    }
  };

  const handleApproveAndConvert = async () => {
    if (!selected) return;
    if (demoActive) {
      if (selected.generatedStudentId) {
        toast.info(`Already converted to ${selected.generatedStudentId}`);
        return;
      }
      const teacher = teachers.find((t) => t.id === assignedTeacherId);
      const nextNum = demoStore.students.length + 1;
      const newId = `MSMQ-2026-${String(nextNum).padStart(4, '0')}`;
      setDemoStore((prev) => {
        const newStudent = {
          id: newId,
          studentId: newId,
          studentName: selected.studentName,
          dob: selected.dob || '',
          gender: selected.gender || 'Male',
          fatherName: selected.fatherName || '',
          motherName: selected.motherName || '',
          mobile: selected.mobile || '',
          program: selected.applyingFor || '',
          assignedTeacherId: teacher?.id || '',
          assignedTeacherName: teacher?.name || '',
          status: 'Active',
          address: selected.address || '',
          city: selected.city || 'Malegaon',
          state: selected.state || 'Maharashtra',
          pinCode: selected.pinCode || '',
          admissionDate: new Date().toISOString().slice(0, 10)
        };
        return {
          ...prev,
          students: [newStudent, ...prev.students],
          admissions: prev.admissions.map((a) =>
            a.applicationId === selected.applicationId
              ? {
                  ...a,
                  status: 'Approved',
                  generatedStudentId: newId,
                  adminRemarks: remarks || 'Approved in Demo Mode.'
                }
              : a
          )
        };
      });
      toast.success(`Demo Mode: Approved & generated Student ID ${newId}.`);
      setSelected({
        ...selected,
        status: 'Approved',
        generatedStudentId: newId,
        adminRemarks: remarks
      });
      return;
    }
    setProcessing(true);
    try {
      const teacher = teachers.find((t) => t.id === assignedTeacherId);
      const student = await approveAdmissionAndConvert(selected, {
        assignedTeacherId: teacher?.id || '',
        assignedTeacherName: teacher?.name || '',
        adminRemarks: remarks
      });
      toast.success(`Approved! Permanent Student ID ${student.studentId} generated.`);
      setSelected({
        ...selected,
        status: 'Approved',
        generatedStudentId: student.studentId,
        adminRemarks: remarks
      });
      onRefresh();
    } catch (err) {
      toast.error(err.message || 'Could not approve application.');
    } finally {
      setProcessing(false);
    }
  };

  const handlePdf = async () => {
    try {
      await downloadElementAsPdf(
        printRef.current,
        `Admission-${selected.applicationId}.pdf`
      );
      toast.success('Application PDF downloaded.');
    } catch (err) {
      toast.error(err.message || 'PDF generation failed.');
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '0.15rem' }}>Admission Management</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
          Review applications, inspect private uploaded documents, request corrections, or approve
          and generate permanent MSMQ Student IDs.
        </p>
      </div>

      <div className="card" style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap', padding: '1rem' }}>
        <div style={{ flex: '1 1 260px', position: 'relative' }}>
          <input
            className="form-control"
            style={{ paddingLeft: '2.2rem' }}
            placeholder="Search Application ID, student, father, mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Search
            size={15}
            style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
        </div>
        <select
          className="form-control"
          style={{ flex: '1 1 190px' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Application Statuses</option>
          {ADMISSION_STATUSES.map((st) => (
            <option key={st} value={st}>{st}</option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No Admission Applications Found"
          description="Applications submitted via the Online Admission Form will appear here for review."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Application ID</th>
                <th>Applicant Name</th>
                <th>Applying For</th>
                <th>Father & Mobile</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Student ID</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((app) => (
                <tr key={app.applicationId}>
                  <td><strong>{app.applicationId}</strong></td>
                  <td>{app.studentName}</td>
                  <td>{app.applyingFor}</td>
                  <td>
                    <div>{app.fatherName}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{app.mobile}</div>
                  </td>
                  <td>{formatDate(app.submittedAt)}</td>
                  <td><StatusBadge status={app.status} /></td>
                  <td>
                    {app.generatedStudentId ? (
                      <span className="badge badge-gold">{app.generatedStudentId}</span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => openReview(app)}
                    >
                      <Eye size={14} /> Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Review Application Modal */}
      {selected && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-panel-lg">
            <div className="modal-header no-print">
              <div>
                <h3 style={{ margin: 0 }}>Review Admission — {selected.applicationId}</h3>
                <StatusBadge status={selected.status} />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" className="btn btn-outline btn-sm" onClick={handlePdf}>
                  <Download size={14} /> PDF
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
                  <Printer size={14} /> Print
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setSelected(null)}>
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Uploaded Documents */}
            <div className="card no-print" style={{ marginBottom: '1rem', background: 'var(--bg-subtle)' }}>
              <h4 style={{ marginBottom: '0.6rem' }}>Uploaded Private Documents</h4>
              {Object.keys(selected.documents || {}).length === 0 ? (
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                  No documents uploaded.
                </p>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                  {Object.entries(selected.documents).map(([key, docObj]) => (
                    <a
                      key={key}
                      href={docObj.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-outline btn-sm"
                    >
                      {key} <ExternalLink size={13} />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Admin Decision Controls */}
            <div className="card card-gold no-print" style={{ marginBottom: '1.25rem' }}>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Assign Teacher Upon Approval (Optional)</label>
                  <select
                    className="form-control"
                    value={assignedTeacherId}
                    onChange={(e) => setAssignedTeacherId(e.target.value)}
                  >
                    <option value="">Select Teacher</option>
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Admin Remarks</label>
                  <input
                    className="form-control"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Notes or missing document instructions..."
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={processing}
                  onClick={() => handleStatusChange('Under Review')}
                >
                  Mark Under Review
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={processing}
                  onClick={() => handleStatusChange('Documents Required')}
                >
                  <FileWarning size={14} /> Request Corrections / Docs
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={processing}
                  onClick={() => handleStatusChange('Rejected')}
                >
                  <XCircle size={14} /> Reject
                </button>
                {!selected.generatedStudentId && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    disabled={processing}
                    onClick={handleApproveAndConvert}
                    style={{ marginLeft: 'auto' }}
                  >
                    <CheckCircle size={15} />
                    {processing ? 'Processing...' : 'Approve & Generate Student ID'}
                  </button>
                )}
              </div>
            </div>

            <div ref={printRef}>
              <PrintableAdmissionForm application={selected} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
