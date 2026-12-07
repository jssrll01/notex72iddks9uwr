import React from 'react'
import { createRoot } from 'react-dom/client'
import PwaLayer from './PwaLayer.jsx'
import { initPwa } from './pwa.js'

if (!document.getElementById('notex-pwa-root')) {
  const el = document.createElement('div')
  el.id = 'notex-pwa-root'
  document.body.appendChild(el)
  createRoot(el).render(<PwaLayer />)
  initPwa()
}
