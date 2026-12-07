import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence, animate } from 'framer-motion'
import { saveAs } from 'file-saver'
import { Btn, Icon, hap } from './ui.jsx'
import { FORMATS, buildFile, safeName } from './exporter.js'
export default function ExportSheet({ getDoc, onClose, toast }) {
  const [job, setJob] = useState(null)
  const [pct, setPct] = useState(0)
  const [done, setDone] = useState(false)
  const ctl = useRef(null), dead = useRef(false)
  useEffect(() => () => { dead.current = true; ctl.current && ctl.current.stop() }, [])
  const status = done ? 'Done' : pct < 20 ? 'Preparing…' : pct < 70 ? 'Converting…' : 'Packaging…'
  const start = f => {
    hap(15)
    const { title, html } = getDoc()
    dead.current = false
    setJob(f); setPct(0); setDone(false)
    const p = buildFile(f.ext, title, html).catch(e => { console.error(e); return null })
    ctl.current = animate(0, 100, {
      duration: 10, ease: 'easeInOut', onUpdate: v => setPct(v),
      onComplete: async () => {
        const blob = await p
        if (dead.current) return
        if (!blob) { toast('Export failed'); setJob(null); setPct(0); return }
        const name = safeName(title) + '.' + f.ext
        setPct(100); setDone(true); hap([20, 40, 20])
        toast('Exported ' + name)
        setTimeout(() => saveAs(blob, name), 700)
        setTimeout(() => { if (!dead.current) onClose() }, 1600)
      }
    })
  }
  const cancel = () => { hap(8); dead.current = true; ctl.current && ctl.current.stop(); setJob(null); setPct(0); setDone(false); toast('Export cancelled') }
  return (
    <motion.div className="scrim sh" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => !job && onClose()}>
      <motion.div className="sheet" onClick={e => e.stopPropagation()} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: 0.28, ease: 'easeOut' }}>
        <div className="grab" />
        <AnimatePresence mode="wait" initial={false}>
          {!job ? (
            <motion.div key="l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <h3>Download as</h3>
              <div className="flist">
                {FORMATS.map(f => (
                  <Btn key={f.ext} className="fmt" onClick={() => start(f)}>
                    <span className="fi"><Icon n={f.icon} s={20} /></span>
                    <span><b>.{f.ext}</b><small>{f.label}</small></span>
                  </Btn>
                ))}
              </div>
              <div className="acts"><Btn className="txt" onClick={onClose}>Cancel</Btn></div>
            </motion.div>
          ) : (
            <motion.div key="p" className="prog" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              <div className="pbig">
                {done ? (
                  <svg width="64" height="64" viewBox="0 0 64 64">
                    <motion.circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4 }} />
                    <motion.path d="M20 33l9 9 16-18" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.3 }} />
                  </svg>
                ) : <Icon n={job.icon} s={44} w={1.5} />}
              </div>
              <b>Exporting .{job.ext}</b>
              <div className="pbar"><div className="pfill" style={{ width: pct + '%' }} /></div>
              <div className="prow">
                <AnimatePresence mode="wait" initial={false}><motion.span key={status} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}>{status}</motion.span></AnimatePresence>
                <b>{Math.round(pct)}%</b>
              </div>
              {!done && <Btn className="txt dk" onClick={cancel}>Cancel</Btn>}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
