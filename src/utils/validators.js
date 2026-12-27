export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const ALLOWED_DOC_TYPES = [...ALLOWED_IMAGE_TYPES, 'application/pdf'];

export function validateFile(file, { allowPdf = true, maxBytes = MAX_UPLOAD_BYTES } = {}) {
  if (!file) return { valid: true };
  const allowed = allowPdf ? ALLOWED_DOC_TYPES : ALLOWED_IMAGE_TYPES;
  if (!allowed.includes(file.type)) {
    return {
      valid: false,
      error: allowPdf
        ? 'Invalid file type. Only JPG, PNG, WebP, or PDF files are allowed.'
        : 'Invalid image type. Only JPG, PNG, or WebP images are allowed.'
    };
  }
  if (file.size > maxBytes) {
    return {
      valid: false,
      error: `File size exceeds ${(maxBytes / (1024 * 1024)).toFixed(0)} MB limit.`
    };
  }
  return { valid: true };
}

export function validatePhone(phone) {
  if (!phone) return false;
  const cleaned = phone.replace(/[\s\-+()]/g, '');
  return /^[0-9]{10,13}$/.test(cleaned);
}

export function validateEmail(email) {
  if (!email) return true; // optional unless required
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePinCode(pin) {
  if (!pin) return false;
  return /^[1-9][0-9]{5}$/.test(pin.trim());
}

export function validateAadhaarOptional(aadhaar) {
  if (!aadhaar) return true;
  const cleaned = aadhaar.replace(/\s+/g, '');
  return /^[0-9]{12}$/.test(cleaned);
}

export function maskAadhaar(aadhaar) {
  if (!aadhaar) return 'Not Provided';
  const cleaned = aadhaar.replace(/\s+/g, '');
  if (cleaned.length < 4) return '****';
  return `XXXX-XXXX-${cleaned.slice(-4)}`;
}

export function extractYouTubeId(url) {
  if (!url) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/
  ];
  for (const regex of patterns) {
    const match = url.trim().match(regex);
    if (match && match[1]) return match[1];
  }
  return null;
}

export function getYouTubeThumbnail(url) {
  const id = extractYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null;
}
