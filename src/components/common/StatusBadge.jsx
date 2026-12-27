import React from 'react';

const STATUS_CLASS = {
  Active: 'badge-success',
  Present: 'badge-success',
  Approved: 'badge-success',
  Published: 'badge-success',
  'Completed / Farigh': 'badge-gold',
  Submitted: 'badge-info',
  'Under Review': 'badge-warning',
  'Documents Required': 'badge-warning',
  Leave: 'badge-warning',
  Unread: 'badge-warning',
  Transferred: 'badge-info',
  Replied: 'badge-success',
  Rejected: 'badge-danger',
  Absent: 'badge-danger',
  Inactive: 'badge-danger'
};

export default function StatusBadge({ status }) {
  const cls = STATUS_CLASS[status] || 'badge-info';
  return <span className={`badge ${cls}`}>{status || 'Unknown'}</span>;
}
