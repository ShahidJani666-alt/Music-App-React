import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
/* Side effect: defines window.particlesJS (no CDN — works with tracking prevention) */
import 'particles.js/particles.js'
import { patchParticlesDeepExtend } from './particlesDeepExtendPatch.js'
patchParticlesDeepExtend()
import './oni.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)