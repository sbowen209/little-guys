import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { HANDOVER, NEW, whereIs } from './Front/address.js'

// The long address on GitHub Pages leads to the short one, but for the page that hands over what was kept there.
const { origin, hash } = window.location
if (whereIs(origin) === 'old' && hash !== HANDOVER) window.location.replace(`${NEW}/${hash}`)
else createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
