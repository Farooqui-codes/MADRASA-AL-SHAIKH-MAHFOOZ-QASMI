/**
 * PRODUCTION SERVER REFERENCE: Firebase Cloud Function for Official WhatsApp Business Cloud API
 * --------------------------------------------------------------------------------------------
 * Security Rules:
 * - Store WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID ONLY in Firebase Functions Secrets.
 * - Never expose Cloud API tokens in client-side React code.
 * - Enforce Firebase ID Token verification + Admin role check in Firestore `users/{uid}`.
 * - Respect parental opt-in (`whatsappOptIn !== false`), rate-limit batches, and log idempotency keys.
 *
 * Deployment steps (when upgrading from Demo Mode to Live Cloud API):
 * 1. firebase functions:secrets:set WHATSAPP_ACCESS_TOKEN
 * 2. firebase functions:secrets:set WHATSAPP_PHONE_NUMBER_ID
 * 3. Deploy this HTTPS function and set VITE_WHATSAPP_CLOUD_FUNCTION_URL in .env.
 */

/*
const { onRequest } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');
admin.initializeApp();

exports.sendWhatsAppBroadcast = onRequest(
  { cors: true, secrets: ['WHATSAPP_ACCESS_TOKEN', 'WHATSAPP_PHONE_NUMBER_ID'] },
  async (req, res) => {
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
      const authHeader = req.headers.authorization || '';
      const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
      if (!idToken) return res.status(401).json({ error: 'Missing Authorization token' });

      const decoded = await admin.auth().verifyIdToken(idToken);
      const userSnap = await admin.firestore().doc(`users/${decoded.uid}`).get();
      if (!userSnap.exists || userSnap.data().role !== 'admin') {
        return res.status(403).json({ error: 'Admin authorization required' });
      }

      const { message, templateName, recipients = [], idempotencyKey } = req.body;
      if (!idempotencyKey) return res.status(400).json({ error: 'Missing idempotencyKey' });

      // Duplicate broadcast guard
      const dupCheck = await admin
        .firestore()
        .collection('whatsappBroadcasts')
        .where('idempotencyKey', '==', idempotencyKey)
        .limit(1)
        .get();
      if (!dupCheck.empty) {
        return res.status(409).json({ error: 'Duplicate broadcast prevented.' });
      }

      const token = process.env.WHATSAPP_ACCESS_TOKEN;
      const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
      const endpoint = `https://graph.facebook.com/v21.0/${phoneId}/messages`;

      const results = [];
      for (const recipient of recipients) {
        if (recipient.whatsappOptIn === false) {
          results.push({ uid: recipient.uid, phone: recipient.phone, deliveryStatus: 'Skipped (Opted Out)' });
          continue;
        }

        const payload = templateName
          ? {
              messaging_product: 'whatsapp',
              to: recipient.phone,
              type: 'template',
              template: {
                name: templateName,
                language: { code: 'en' },
                components: [{ type: 'body', parameters: [{ type: 'text', text: message }] }]
              }
            }
          : {
              messaging_product: 'whatsapp',
              to: recipient.phone,
              type: 'text',
              text: { body: message }
            };

        const apiRes = await fetch(endpoint, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
        const apiJson = await apiRes.json();
        results.push({
          uid: recipient.uid,
          name: recipient.name,
          phone: recipient.phone,
          messageId: apiJson?.messages?.[0]?.id || null,
          deliveryStatus: apiRes.ok ? 'Sent to Meta Queue' : `Failed: ${apiJson?.error?.message || 'Error'}`
        });

        // Rate-limit spacing (120ms between requests)
        await new Promise((r) => setTimeout(r, 120));
      }

      return res.json({ status: 'Processed', results });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
);
*/
