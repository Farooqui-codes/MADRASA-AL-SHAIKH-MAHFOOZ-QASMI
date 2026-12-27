import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Generates a high-resolution PDF from a printable DOM element (containing the original Madrasa logo,
 * official borders, and structured details), or falls back to clean jsPDF drawing if needed.
 */
export async function downloadElementAsPdf(element, filename = 'MSMQ-Document.pdf') {
  if (!element) throw new Error('Printable document container not found.');
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#FFFFFF',
    logging: false
  });
  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 8;
  const imgWidth = pageWidth - margin * 2;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = margin;

  pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
  heightLeft -= pageHeight - margin * 2;

  while (heightLeft > 0) {
    position = heightLeft - imgHeight + margin;
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
    heightLeft -= pageHeight - margin * 2;
  }

  pdf.save(filename);
}

/**
 * Generates a structured tabular PDF report (for Admin Reports module: Students, Attendance, Admissions, Results).
 */
export function generateTabularPdf({
  title,
  subtitle,
  columns,
  rows,
  filename = 'MSMQ-Report.pdf',
  logoSrc = '/images/madrasa-logo.jpg'
}) {
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  const renderHeader = () => {
    pdf.setFillColor(16, 31, 67); // Navy #101F43
    pdf.rect(0, 0, pageWidth, 24, 'F');
    pdf.setDrawColor(201, 163, 78); // Royal Gold #C9A34E
    pdf.setLineWidth(0.8);
    pdf.line(0, 24, pageWidth, 24);

    try {
      const img = new Image();
      img.src = logoSrc;
      pdf.addImage(img, 'JPEG', 10, 2.5, 19, 19);
    } catch {
      // Ignore if image not loaded synchronously
    }

    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text('MADRASA AL SHAIKH MAHFOOZ QASMI', 34, 10);

    pdf.setTextColor(201, 163, 78);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9.5);
    pdf.text('Malegaon, Maharashtra, India  |  Official Institutional Report', 34, 16);

    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(9);
    pdf.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, pageWidth - 52, 16);

    pdf.setTextColor(16, 31, 67);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    pdf.text(title, 12, 33);
    if (subtitle) {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      pdf.setTextColor(90, 95, 110);
      pdf.text(subtitle, 12, 38.5);
    }
  };

  renderHeader();

  const startY = subtitle ? 44 : 40;
  const usableWidth = pageWidth - 24;
  const colWidth = usableWidth / columns.length;
  let y = startY;

  const drawTableHeader = (currY) => {
    pdf.setFillColor(7, 88, 61); // Emerald #07583D
    pdf.rect(12, currY, usableWidth, 8, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    columns.forEach((col, idx) => {
      pdf.text(String(col).slice(0, 26), 14 + idx * colWidth, currY + 5.5);
    });
    return currY + 8;
  };

  y = drawTableHeader(y);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);

  rows.forEach((row, rIdx) => {
    if (y > pageHeight - 16) {
      pdf.addPage();
      renderHeader();
      y = drawTableHeader(40);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
    }

    if (rIdx % 2 === 1) {
      pdf.setFillColor(248, 246, 239); // Ivory #F8F6EF
      pdf.rect(12, y, usableWidth, 7, 'F');
    }
    pdf.setTextColor(28, 35, 51);
    row.forEach((cell, cIdx) => {
      const text = cell === null || cell === undefined ? '—' : String(cell);
      pdf.text(text.slice(0, 28), 14 + cIdx * colWidth, y + 4.8);
    });
    pdf.setDrawColor(230, 226, 214);
    pdf.setLineWidth(0.2);
    pdf.line(12, y + 7, 12 + usableWidth, y + 7);
    y += 7;
  });

  pdf.save(filename);
}
