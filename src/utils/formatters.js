export function formatDate(input) {
  if (!input) return '—';
  let date;
  if (typeof input?.toDate === 'function') {
    date = input.toDate();
  } else if (input?.seconds) {
    date = new Date(input.seconds * 1000);
  } else {
    date = new Date(input);
  }
  if (Number.isNaN(date.getTime())) return String(input);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}

export function formatDateTime(input) {
  if (!input) return '—';
  let date;
  if (typeof input?.toDate === 'function') {
    date = input.toDate();
  } else if (input?.seconds) {
    date = new Date(input.seconds * 1000);
  } else {
    date = new Date(input);
  }
  if (Number.isNaN(date.getTime())) return String(input);
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function calculateGrade(percentage) {
  const p = Number(percentage) || 0;
  if (p >= 90) return 'A+ (Mumtaz)';
  if (p >= 80) return 'A (Jayyid Jiddan)';
  if (p >= 70) return 'B+ (Jayyid)';
  if (p >= 60) return 'B (Maqbool)';
  if (p >= 45) return 'C (Pass)';
  return 'Needs Improvement';
}

export function formatStudentId(year, seq) {
  const padded = String(seq).padStart(4, '0');
  return `MSMQ-${year}-${padded}`;
}

export function generateApplicationId() {
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  const timeFrag = Date.now().toString().slice(-3);
  return `APP-${year}-${random}${timeFrag}`;
}

export function exportRowsToCsv(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(','))
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
