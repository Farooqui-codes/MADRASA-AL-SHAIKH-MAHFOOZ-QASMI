import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

const GITHUB_RAW_OG_FALLBACK =
  'https://raw.githubusercontent.com/Farooqui-codes/MADRASA-AL-SHAIKH-MAHFOOZ-QASMI/main/public/images/og-preview.jpg';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const rawSiteUrl =
    env.VITE_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.URL || process.env.CF_PAGES_URL || process.env.RENDER_EXTERNAL_URL || '');
  const siteUrl = rawSiteUrl.replace(/\/+$/, '');
  const ogImageUrl = siteUrl ? `${siteUrl}/images/og-preview.jpg` : GITHUB_RAW_OG_FALLBACK;
  const ogUrlMeta = siteUrl ? `<meta property="og:url" content="${siteUrl}/" />` : '';

  return {
    plugins: [
      react(),
      {
        name: 'inject-og-site-url',
        transformIndexHtml(html) {
          return html
            .replace(/__OG_IMAGE_URL__/g, ogImageUrl)
            .replace(/__OG_URL_META__/g, ogUrlMeta);
        }
      }
    ],
    build: {
      outDir: 'dist',
      sourcemap: false,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom', 'react-router-dom'],
            firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/storage'],
            charts: ['recharts'],
            motion: ['framer-motion'],
            pdf: ['jspdf', 'html2canvas']
          }
        }
      }
    }
  };
});
