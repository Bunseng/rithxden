import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Khmer first — Moul/Moulpali ship a khmer subset only in their khmer-*.css.
import '@fontsource/moul/khmer-400.css'
import '@fontsource/moul/latin-400.css'
import '@fontsource/moulpali/khmer-400.css'
import '@fontsource/kantumruy-pro/khmer-400.css'
import '@fontsource/kantumruy-pro/khmer-600.css'
import '@fontsource/kantumruy-pro/latin-400.css'
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-500.css'
import '@fontsource/pinyon-script/latin-400.css'

import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
