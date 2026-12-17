import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// The site's six families. Khmer lives in Kantumruy Pro's khmer subset,
// which @fontsource ships in a separate file from the latin one.
import '@fontsource/kantumruy-pro/khmer-400.css'
import '@fontsource/kantumruy-pro/khmer-500.css'
import '@fontsource/kantumruy-pro/khmer-600.css'
import '@fontsource/kantumruy-pro/khmer-700.css'
import '@fontsource/kantumruy-pro/latin-400.css'
import '@fontsource/kantumruy-pro/latin-500.css'
import '@fontsource/kantumruy-pro/latin-700.css'
import '@fontsource/inria-serif/latin-400.css'
import '@fontsource/inria-serif/latin-700.css'
import '@fontsource/julius-sans-one/latin-400.css'
import '@fontsource/grape-nuts/latin-400.css'
import '@fontsource/jersey-20/latin-400.css'
import '@fontsource/gotu/latin-400.css'

import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
