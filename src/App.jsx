import { useState, useEffect, useCallback } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import Home from './Home.jsx'
import Editor from './Editor.jsx'
import { Toasts } from './ui.jsx'
const K = 'notex.docs.v1', KL = 'notex.log.v1'
const uid = () => Math.random().toString(36).slice(2, 9)
const mk = (title, html, extra = {}) => { const n = Date.now(); return { id: uid(), title, html, created: n, opened: n, modified: n, starred: false, offline: false, deleted: false, ...extra } }
const seed = () => [
  mk('Welcome to Notex', '<h1>Welcome to Notex</h1><p>Write, format and organise your documents. Everything is saved on this device.</p>', { starred: true, offline: true }),
  mk('Meeting notes', '<h2>Meeting notes</h2><ul><li>Agenda</li><li>Action items</li></ul>', { opened: Date.now() - 86400000 }),
  mk('Shopping list', '<p>Milk, eggs, bread, coffee, fruit</p>', { opened: Date.now() - 172800000 })
]
const load = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) || f() } catch { return f() } }
export default function App() {
  const [docs, setDocs] = useState(() => load(K, seed))
  const [log, setLog] = useState(() => load(KL, () => []))
  const [openId, setOpenId] = useState(null)
  const [filter, setFilter] = useState('recent')
  const [toasts, setToasts] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { const t = setTimeout(() => setLoading(false), 700); return () => clearTimeout(t) }, [])
  useEffect(() => { try { localStorage.setItem(K, JSON.stringify(docs)) } catch {} }, [docs])
  useEffect(() => { try { localStorage.setItem(KL, JSON.stringify(log)) } catch {} }, [log])
  const toast = useCallback(m => {
    const id = uid(); setToasts(t => [...t, { id, m }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2200)
  }, [])
  const addLog = useCallback(m => setLog(l => [{ t: Date.now(), m }, ...l].slice(0, 50)), [])
  const update = useCallback((id, p) => setDocs(d => d.map(x => x.id === id ? { ...x, ...p } : x)), [])
  const A = {
    update,
    open: id => { const d = docs.find(x => x.id === id); if (d.deleted) return toast('Restore this document to open it'); update(id, { opened: Date.now() }); setOpenId(id); addLog('Opened ' + d.title) },
    create: (title = 'Untitled document', html = '') => { const d = mk(title, html); setDocs(x => [d, ...x]); setOpenId(d.id); addLog('Created ' + title) },
    copy: id => { const d = docs.find(x => x.id === id); setDocs(x => [mk('Copy of ' + d.title, d.html), ...x]); toast('Copy created'); addLog('Copied ' + d.title) },
    del: id => { update(id, { deleted: true }); toast('Moved to Bin'); addLog('Deleted a document') },
    restore: id => { update(id, { deleted: false }); toast('Restored'); addLog('Restored a document') },
    destroy: id => { setDocs(d => d.filter(x => x.id !== id)); toast('Deleted forever') },
    back: () => setOpenId(null),
    clear: () => { setDocs([]); setLog([]); toast('All data cleared') }
  }
  const doc = docs.find(d => d.id === openId)
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {doc ? (
          <motion.div key="ed" className="screen" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} transition={{ duration: 0.22 }}>
            <Editor key={doc.id} doc={doc} A={A} toast={toast} />
          </motion.div>
        ) : (
          <motion.div key="home" className="screen" initial={{ x: -30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }} transition={{ duration: 0.22 }}>
            <Home docs={docs} log={log} loading={loading} A={A} toast={toast} filter={filter} setFilter={setFilter} />
          </motion.div>
        )}
      </AnimatePresence>
      <Toasts list={toasts} />
    </MotionConfig>
  )
}
