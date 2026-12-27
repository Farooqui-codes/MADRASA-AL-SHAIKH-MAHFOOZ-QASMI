import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { DEFAULT_SITE_CONTENT } from '../../constants/institutionalData';
import { DEMO_SITE_CONTENT } from '../../demo/demoData';
import { isFirebaseConfigured } from '../../firebase/config';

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
      {/* Bottom-Left: WhatsApp Contact Button */}
      {whatsappUrl && (
        <motion.a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Contact Madrasa on WhatsApp"
          title="Contact via WhatsApp"
          className="no-print"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ scale: 1.06, y: -2 }}
          whileTap={{ scale: 0.96 }}
          style={{
            position: 'fixed',
            left: '16px',
            bottom: '18px',
            zIndex: 950,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.68rem 1rem',
            borderRadius: '999px',
            background: 'linear-gradient(135deg, #07583D 0%, #043E2B 100%)',
            color: '#FFFFFF',
            border: '1.5px solid #C9A34E',
            boxShadow: '0 8px 24px rgba(7, 88, 61, 0.38)',
            fontWeight: 700,
            fontSize: '0.84rem',
            textDecoration: 'none'
          }}
        >
          <MessageCircle size={19} color="#E5CA84" />
          <span>WhatsApp</span>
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
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #101F43 0%, #081228 100%)',
              color: '#E5CA84',
              border: '1.5px solid #C9A34E',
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
