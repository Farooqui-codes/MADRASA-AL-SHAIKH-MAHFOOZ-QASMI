import { collection, addDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/config';

const WHATSAPP_API_ENDPOINT = import.meta.env.VITE_WHATSAPP_CLOUD_FUNCTION_URL || '';

export const isWhatsAppCloudConfigured = Boolean(WHATSAPP_API_ENDPOINT);

export function normalizeWhatsAppPhone(phone = '') {
  const digits = phone.replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`; // Default India country code for Malegaon numbers
  return digits;
}

export function buildWhatsAppChatLink(phone, message) {
  const normalized = normalizeWhatsAppPhone(phone);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export async function fetchWhatsAppHistory() {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(collection(db, 'whatsappBroadcasts'));
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}

/**
 * Dispatches a production broadcast request ONLY if a secure server Cloud Function endpoint
 * (`VITE_WHATSAPP_CLOUD_FUNCTION_URL`) is configured. Never exposes API tokens in the browser
 * and never fabricates successful delivery statuses.
 */
export async function dispatchProductionWhatsAppBroadcast({
  title,
  message,
  templateName,
  recipients,
  idempotencyKey,
  authToken
}) {
  if (!isWhatsAppCloudConfigured) {
    throw new Error(
      'WhatsApp Business Cloud API backend endpoint (VITE_WHATSAPP_CLOUD_FUNCTION_URL) is not configured. Remaining in Demo Mode.'
    );
  }

  const response = await fetch(WHATSAPP_API_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {})
    },
    body: JSON.stringify({
      title,
      message,
      templateName,
      idempotencyKey,
      recipients: recipients.map((r) => ({
        uid: r.uid,
        name: r.name,
        phone: normalizeWhatsAppPhone(r.phone),
        whatsappOptIn: r.whatsappOptIn !== false
      }))
    })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'WhatsApp Cloud API broadcast failed.');
  }

  if (isFirebaseConfigured && db) {
    await addDoc(collection(db, 'whatsappBroadcasts'), {
      title,
      message,
      templateName: templateName || '',
      recipientCount: recipients.length,
      mode: 'WhatsApp Business Cloud API',
      status: data.status || 'Queued',
      recipients: data.results || [],
      idempotencyKey,
      createdAt: serverTimestamp()
    });
  }

  return data;
}
