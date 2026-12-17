import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'

/**
 * og:image must be an ABSOLUTE url or Telegram and Messenger drop the
 * thumbnail silently. Vercel exposes the deployment host in VERCEL_URL, so
 * the preview works on whatever domain the site actually lands on; set
 * VITE_SITE_URL to pin a custom domain.
 */
const ogOrigin =
  process.env.VITE_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  (process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`) ||
  'https://rithxden.vercel.app'

export default defineConfig({
  plugins: [
    {
      name: 'og-origin',
      transformIndexHtml: (html) => html.replaceAll('%OG_ORIGIN%', ogOrigin),
    },
    react(),
    // `import Crest from './crest.svg?react'` -> a React component, so the
    // decorative elements can be animated by GSAP in place.
    svgr({ include: '**/*.svg?react' }),
  ],
  build: {
    assetsInlineLimit: 2048,
  },
})
