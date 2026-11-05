import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'

export default defineConfig({
  plugins: [
    react(),
    // `import Crest from './crest.svg?react'` -> a React component, so the
    // decorative elements can be animated by GSAP in place.
    svgr({ include: '**/*.svg?react' }),
  ],
  build: {
    assetsInlineLimit: 2048,
  },
})
