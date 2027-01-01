import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { HANDOVER, NEW, whereIs } from './Front/address.js'

// The long address on GitHub Pages leads to the short one, but for the page that hands over what was kept there.
const isOld = whereIs(window.location.origin) === 'old'
const leave = () => { const { hash } = window.location; if (hash !== HANDOVER) window.location.replace(`${NEW}/${hash}`) }
if (isOld) { leave(); window.addEventListener('hashchange', leave) }
if (!isOld || window.location.hash === HANDOVER) createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
