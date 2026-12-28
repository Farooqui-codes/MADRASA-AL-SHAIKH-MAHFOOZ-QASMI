import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { DEFAULT_SITE_CONTENT } from '../../constants/institutionalData';
import { DEMO_SITE_CONTENT } from '../../demo/demoData';
import { isFirebaseConfigured } from '../../firebase/config';

function WhatsAppBrandIcon({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fill="#FFFFFF"
        d="M16.003 3.2C8.943 3.2 3.2 8.942 3.2 16.003c0 2.256.59 4.458 1.71 6.396L3.1 28.9l6.652-1.744a12.74 12.74 0 0 0 6.251 1.63h.005c7.059 0 12.802-5.743 12.802-12.783 0-3.418-1.331-6.631-3.748-9.048A12.72 12.72 0 0 0 16.003 3.2Zm0 23.428h-.004a10.6 10.6 0 0 1-5.405-1.479l-.388-.23-3.947 1.035 1.053-3.848-.252-.402a10.575 10.575 0 0 1-1.622-5.647c0-5.85 4.76-10.61 10.569-10.61 2.833 0 5.497 1.104 7.5 3.109a10.542 10.542 0 0 1 3.106 7.503c0 5.85-4.761 10.569-10.61 10.569Zm5.821-7.953c-.319-.16-1.886-.93-2.178-1.037-.292-.106-.504-.16-.717.16-.212.318-.823 1.036-1.01 1.249-.186.212-.372.239-.69.08-.319-.16-1.346-.496-2.564-1.582-.948-.846-1.588-1.89-1.774-2.208-.186-.32-.02-.492.14-.651.143-.143.319-.372.478-.558.16-.186.213-.319.319-.531.106-.212.053-.398-.027-.558-.08-.16-.717-1.728-.983-2.365-.259-.622-.522-.538-.717-.548l-.611-.01c-.213 0-.558.08-.85.398-.292.319-1.116 1.09-1.116 2.658s1.142 3.083 1.302 3.296c.159.212 2.248 3.433 5.446 4.813.76.329 1.354.525 1.817.672.764.243 1.459.209 2.008.127.612-.091 1.886-.771 2.152-1.515.265-.744.265-1.382.186-1.515-.08-.133-.293-.212-.612-.372Z"
      />
    </svg>
  );
}

export default function FloatingActions({ whatsappNumber = '' }) {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 260);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const fallbackPhone = isFirebaseConfigured
    ? DEFAULT_SITE_CONTENT.contact.whatsapp
    : DEMO_SITE_CONTENT.contact.whatsapp;

  const digits = (whatsappNumber || fallbackPhone || '').replace(/[^0-9]/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  const whatsappUrl = normalized
    ? `https://wa.me/${normalized}?text=${encodeURIComponent(
        'Assalamu Alaikum, I would like information regarding Madrasa Al Shaikh Mahfooz Qasmi, Malegaon.'
      )}`
    : null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Bottom-Left: WhatsApp Logo Icon Button */}
      {whatsappUrl && (
        <motion.a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Contact Madrasa on WhatsApp"
          title="Chat on WhatsApp"
          className="no-print"
          initial={{ opacity: 0, scale: 0.85, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          whileHover={{ scale: 1.09, y: -2 }}
          whileTap={{ scale: 0.95 }}
          style={{
            position: 'fixed',
            left: '16px',
            bottom: '18px',
            zIndex: 950,
            width: '52px',
            height: '52px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
            border: '2px solid #C9A34E',
            boxShadow: '0 8px 24px rgba(18, 140, 126, 0.42)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none'
          }}
        >
          <WhatsAppBrandIcon size={28} />
        </motion.a>
      )}

      {/* Bottom-Right: Go To Top Button */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            onClick={scrollToTop}
            aria-label="Go to top"
            title="Back to Top"
            className="no-print"
            initial={{ opacity: 0, scale: 0.8, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 14 }}
            whileHover={{ scale: 1.08, y: -2 }}
            whileTap={{ scale: 0.95 }}
            style={{
              position: 'fixed',
              right: '16px',
              bottom: '18px',
              zIndex: 950,
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #123D32 0%, #0B2923 100%)',
              color: '#D1B985',
              border: '1.5px solid #B69A62',
              boxShadow: '0 8px 24px rgba(9, 20, 46, 0.38)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <ArrowUp size={20} />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
