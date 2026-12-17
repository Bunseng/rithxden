import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Khmer and the body text: Google Sans, which has carried a Khmer subset
// since it was released under the OFL in November 2025. Kantumruy Pro stays
// in the CSS stack as a local fallback but is no longer downloaded.
import '@fontsource/google-sans/khmer-400.css'
import '@fontsource/google-sans/khmer-500.css'
import '@fontsource/google-sans/khmer-600.css'
import '@fontsource/google-sans/khmer-700.css'
import '@fontsource/google-sans/latin-400.css'
import '@fontsource/google-sans/latin-500.css'
import '@fontsource/google-sans/latin-700.css'

// English: Inria Serif for the display lines, Julius Sans One for body copy.
import '@fontsource/inria-serif/latin-400.css'
import '@fontsource/inria-serif/latin-700.css'
import '@fontsource/julius-sans-one/latin-400.css'

// the three display faces the design uses for single elements
import '@fontsource/grape-nuts/latin-400.css'
import '@fontsource/jersey-20/latin-400.css'
import '@fontsource/gotu/latin-400.css'

import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
