import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getS } from './settings.js'
const P = {
  menu: 'M3 6h18M3 12h18M3 18h18',
  search: 'M21 21l-4.3-4.3M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  down: 'M12 5v14M5 12l7 7 7-7',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  dots: 'M12 5h.01M12 12h.01M12 19h.01',
  check: 'M5 12l5 5 9-10',
  plus: 'M12 5v14M5 12h14',
  x: 'M6 6l12 12M18 6L6 18',
  undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',
  comment: 'M4 4h16v12H8l-4 4z',
  doc: 'M6 2h8l5 5v15H6zM14 2v5h5M9 13h7M9 17h7',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  users: 'M16 20v-2a4 4 0 0 0-8 0v2M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  offline: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6',
  spam: 'M12 3l9 16H3zM12 10v4M12 17h.01',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  activity: 'M3 12h4l3-8 4 16 3-8h4',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.7M12 17h.01',
  drive: 'M9 3h6l7 12-3 5H5l-3-5z',
  tpl: 'M4 4h16v16H4zM4 10h16M10 10v10',
  align: 'M4 6h16M4 10h10M4 14h16M4 18h10',
  checklist: 'M4 6l2 2 3-3M12 7h9M4 16l2 2 3-3M12 17h9',
  ol: 'M10 6h11M10 12h11M10 18h11M4 5h1v4M4 15h2l-2 3h2',
  format: 'M5 7V4h14v3M12 4v16M9 20h6',
  strike: 'M5 12h14M16 7a4 4 0 0 0-4-2c-2 0-4 1-4 3M8 17a4 4 0 0 0 4 2c2 0 4-1 4-3',
  hi: 'M4 20h16M7 15l7-9 3 3-7 8H7z',
  caret: 'M6 9l6 6 6-6',
  chev: 'M9 6l6 6-6 6',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16'
}
export const Icon = ({ n, s = 22, c = 'currentColor', w = 1.8 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={n === 'dots' ? 3 : w} strokeLinecap="round" strokeLinejoin="round"><path d={P[n]} /></svg>
)
export function Btn({ children, className = '', onClick, ...rest }) {
  const [rp, setRp] = useState([])
  const down = e => {
    hap(8)
    const b = e.currentTarget.getBoundingClientRect(), id = Math.random()
    setRp(x => [...x, { id, x: e.clientX - b.left, y: e.clientY - b.top }])
    setTimeout(() => setRp(x => x.filter(v => v.id !== id)), 520)
  }
  return (
    <motion.button whileTap={{ scale: 0.92 }} transition={{ duration: 0.15 }} className={'btn ' + className} onPointerDown={down} onClick={onClick} {...rest}>
      {children}
      {rp.map(r => <span key={r.id} className="rip" style={{ left: r.x, top: r.y }} />)}
    </motion.button>
  )
}
export const Pop = ({ children, origin = 'top right', className = '', style }) => (
  <motion.div className={className} style={{ ...style, transformOrigin: origin }} initial={{ opacity: 0, scale: 0.88 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.18 }}>{children}</motion.div>
)
export const Switch = ({ on }) => <span className={'sw' + (on ? ' on' : '')}><motion.i animate={{ x: on ? 16 : 0 }} transition={{ type: 'spring', stiffness: 520, damping: 30 }} /></span>
export function Modal({ title, children, onClose, actions }) {
  return (
    <motion.div className="scrim m" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} onClick={onClose}>
      <motion.div className="modal" onClick={e => e.stopPropagation()} initial={{ opacity: 0, scale: 0.92, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }}>
        <h3>{title}</h3>{children}
        {actions && <div className="acts">{actions}</div>}
      </motion.div>
    </motion.div>
  )
}
export function Prompt({ title, init = '', ok, onClose, label = 'OK' }) {
  const [v, setV] = useState(init)
  return (
    <Modal title={title} onClose={onClose} actions={<><Btn className="txt" onClick={onClose}>Cancel</Btn><Btn className="txt dk" onClick={() => ok(v)}>{label}</Btn></>}>
      <input autoFocus className="inp" value={v} onChange={e => setV(e.target.value)} onKeyDown={e => e.key === 'Enter' && ok(v)} />
    </Modal>
  )
}
export function Toasts({ list }) {
  return (
    <div className="toasts"><AnimatePresence>
      {list.map(t => <motion.div key={t.id} className="toast" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ duration: 0.22 }}>{t.m}</motion.div>)}
    </AnimatePresence></div>
  )
}
const tc = new Map()
export const txt = h => { h = h || ''; let v = tc.get(h); if (v === undefined) { v = new DOMParser().parseFromString(h, 'text/html').body.textContent || ''; if (tc.size > 300) tc.clear(); tc.set(h, v) } return v }
export const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
export const eh = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
export const hap = (p = 10) => { try { if (getS().haptics !== false && navigator.vibrate) navigator.vibrate(p) } catch {} }
export const AnimNum = ({ v }) => (
  <span className="an"><AnimatePresence mode="popLayout" initial={false}>
    <motion.span key={v} style={{ display: 'inline-block' }} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -10, opacity: 0 }} transition={{ duration: 0.18 }}>{v}</motion.span>
  </AnimatePresence></span>
)
export const Empty = ({ icon = 'doc', title, sub }) => (
  <motion.div className="emp" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
    <motion.div className="emi" animate={{ y: [0, -8, 0], rotate: [0, -4, 4, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}><Icon n={icon} s={44} w={1.4} /></motion.div>
    <b>{title}</b><small>{sub}</small>
  </motion.div>
)
