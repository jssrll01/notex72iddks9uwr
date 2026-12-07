import { useState, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Btn, Icon, Pop, Modal, Prompt, Switch, txt, Empty, AnimNum, hap } from './ui.jsx'
import { importFile, ACCEPT } from './importer.js'
import InstallItem from './pwa/InstallItem.jsx'
import StorageRow from './pwa/StorageRow.jsx'
import { useSettings, setS } from './settings.js'
const ACC = [['Default', ''], ['Indigo', '#4F46E5'], ['Violet', '#7C3AED'], ['Pink', '#EC4899'], ['Green', '#188038'], ['Blue', '#1a73e8']]
const NAV = [['recent', 'clock', 'Recent'], ['shared', 'users', 'Shared with me'], ['starred', 'star', 'Starred'], ['offline', 'offline', 'Offline'], ['spam', 'spam', 'Spam'], ['bin', 'trash', 'Bin'], ['activity', 'activity', 'Activity']]
const TPL = [
  ['Blank', ''],
  ['Meeting notes', '<h1>Meeting notes</h1><p>Date:</p><h2>Attendees</h2><ul><li></li></ul><h2>Agenda</h2><ol><li></li></ol><h2>Action items</h2><p></p>'],
  ['Project plan', '<h1>Project plan</h1><h2>Goals</h2><p></p><h2>Milestones</h2><ul><li></li></ul><h2>Risks</h2><p></p>'],
  ['Letter', '<p>Dear ,</p><p><br></p><p>Sincerely,</p>']
]
export default function Home({ docs, log, loading, A, toast, filter, setFilter }) {
  const [q, setQ] = useState('')
  const [grid, setGrid] = useState(() => localStorage.getItem('notex.grid') !== '0')
  const [asc, setAsc] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [fab, setFab] = useState(false)
  const [menu, setMenu] = useState(null)
  const [modal, setModal] = useState(null)
  const [sel, setSel] = useState([])
  const [dark, setDark] = useState(() => localStorage.getItem('notex.theme') === 'dark')
  const [pull, setPull] = useState(0)
  const [drag, setDrag] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [rk, setRk] = useState(0)
  const lp = useRef(), lpFired = useRef(false), ps = useRef(null)
  const fileRef = useRef(), st = useSettings()
    const doImport = async e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; toast('Importing ' + f.name); try { const r = await importFile(f); A.create(r.title, r.html); toast('Imported ' + f.name) } catch (err) { console.error(err); toast(err && err.message ? err.message : 'Could not import this file') } }
    const setG = v => { setGrid(v); localStorage.setItem('notex.grid', v ? '1' : '0') }
  let list = docs.filter(d => filter === 'bin' ? d.deleted : !d.deleted)
  if (filter === 'starred') list = list.filter(d => d.starred)
  if (filter === 'offline') list = list.filter(d => d.offline)
  if (['shared', 'spam', 'activity'].includes(filter)) list = []
  if (q) list = list.filter(d => (d.title + txt(d.html)).toLowerCase().includes(q.toLowerCase()))
  list = [...list].sort((a, b) => asc ? a.opened - b.opened : b.opened - a.opened)
  const go = f => { setFilter(f); setDrawer(false); setSel([]) }
  const label = NAV.find(n => n[0] === filter)[2]
  const mi = (l, f) => <button className="mi" onClick={e => { e.stopPropagation(); setMenu(null); f() }}>{l}</button>
  const mm = modal && modal.t === 'rename' ? docs.find(d => d.id === modal.id) : null
  const lpStart = id => { lpFired.current = false; clearTimeout(lp.current); lp.current = setTimeout(() => { lpFired.current = true; hap(30); setSel(s => s.includes(id) ? s : [...s, id]) }, 480) }
  const lpEnd = () => clearTimeout(lp.current)
  const tap = id => { if (lpFired.current) { lpFired.current = false; return } if (sel.length) { hap(8); setSel(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]) } else A.open(id) }
  const bulk = f => { f(); setSel([]) }
  const togDark = () => { const v = !dark; setDark(v); localStorage.setItem('notex.theme', v ? 'dark' : 'light'); document.documentElement.dataset.theme = v ? 'dark' : 'light'; hap(10) }
  const onTS = e => { ps.current = e.currentTarget.scrollTop <= 0 ? e.touches[0].clientY : null }
  const onTM = e => { if (ps.current == null || refreshing) return; const dy = e.touches[0].clientY - ps.current; if (dy > 0) { setDrag(true); setPull(Math.min(dy * 0.5, 80)) } else if (pull) setPull(0) }
  const onTE = () => { ps.current = null; setDrag(false); if (pull > 55 && !refreshing) { hap(15); setRefreshing(true); setPull(0); setTimeout(() => { setRefreshing(false); setRk(k => k + 1); toast('Up to date') }, 1000) } else setPull(0) }
  return (
    <div className="home" onClick={() => menu && setMenu(null)} onTouchStart={onTS} onTouchMove={onTM} onTouchEnd={onTE} onTouchCancel={onTE}>
        <input ref={fileRef} type="file" accept={ACCEPT} hidden onChange={doImport} />
      <AnimatePresence>{sel.length > 0 && (
        <motion.div key="sb" className="selbar" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ duration: 0.2 }}>
          <Btn className="ib" title="Cancel selection" onClick={() => setSel([])}><Icon n="x" /></Btn>
          <span className="selc"><AnimNum v={sel.length} /> selected</span>
          {filter === 'bin'
            ? <Btn className="ib" title="Restore" onClick={() => bulk(() => { sel.forEach(id => A.update(id, { deleted: false })); toast('Restored ' + sel.length) })}><Icon n="undo" /></Btn>
            : <><Btn className="ib" title="Star" onClick={() => bulk(() => { sel.forEach(id => A.update(id, { starred: true })); toast('Starred ' + sel.length) })}><Icon n="star" /></Btn>
              <Btn className="ib" title="Delete" onClick={() => bulk(() => { sel.forEach(id => A.update(id, { deleted: true })); toast('Moved ' + sel.length + ' to Bin') })}><Icon n="trash" /></Btn></>}
        </motion.div>
      )}</AnimatePresence>
      <div className="ptr" style={{ height: refreshing ? 48 : pull, transition: drag ? 'none' : 'height .25s ease' }}>
        <motion.span style={{ display: 'flex', opacity: refreshing || pull > 10 ? 1 : 0 }} animate={refreshing ? { rotate: 360 } : { rotate: pull * 4 }} transition={refreshing ? { repeat: Infinity, duration: 0.8, ease: 'linear' } : { duration: 0 }}><Icon n="down" s={22} /></motion.span>
      </div>
      <div className="top">
        <Btn className="ib" title="Menu" onClick={() => setDrawer(true)}><Icon n="menu" /></Btn>
        <input className="si" placeholder="Search Notex" value={q} onChange={e => setQ(e.target.value)} />
        <Btn className="ib" title="Folders" onClick={() => toast('Notex Drive folders')}><Icon n="folder" /></Btn>
        <div className="avatar">N</div>
      </div>
      <div className="row2">
        <Btn className="sortb" onClick={() => setAsc(!asc)}>
          <span className="circ"><motion.span animate={{ rotate: asc ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ display: 'flex' }}><Icon n="down" s={18} /></motion.span></span>
          {filter === 'recent' ? 'Date opened by me' : label}
        </Btn>
        <Btn className="ib" title="Toggle view" onClick={() => setG(!grid)}><Icon n={grid ? 'list' : 'grid'} /></Btn>
      </div>
      {loading ? (
        <div className="grid">{[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="card sk-card"><div className="sk" style={{ height: 18, borderRadius: 6, margin: 4 }} /><div className="sk" style={{ height: 120, borderRadius: 8, marginTop: 6 }} /></div>)}</div>
      ) : filter === 'activity' ? (
        <div className="acts-list">{log.length ? log.map((l, i) => <motion.div key={i} className="act" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}><b>{l.m}</b><small>{new Date(l.t).toLocaleString()}</small></motion.div>) : <Empty icon="activity" title="No activity yet" sub="Your recent actions will show up here" />}</div>
      ) : list.length === 0 ? (
        <Empty icon={({ bin: 'trash', starred: 'star', offline: 'offline', shared: 'users', spam: 'spam' })[filter] || 'doc'} title={({ bin: 'Bin is empty', starred: 'No starred documents', offline: 'Nothing available offline', shared: 'Nothing shared with you', spam: 'No spam' })[filter] || (q ? 'No results found' : 'No documents yet')} sub={q ? 'Try a different search' : 'Tap + to create one'} />
      ) : (
        <div key={rk} className={'grid' + (grid ? '' : ' l')}>
          {list.map((d, i) => (
            <motion.div key={d.id} className={'card' + (grid ? '' : ' rowc') + (sel.includes(d.id) ? ' sel' : '')} style={{ zIndex: menu === d.id ? 20 : 1 }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, delay: Math.min(i, 8) * 0.03 }} whileTap={{ scale: 0.97 }} onPointerDown={() => lpStart(d.id)} onPointerUp={lpEnd} onPointerLeave={lpEnd} onPointerCancel={lpEnd} onContextMenu={e => e.preventDefault()} onClick={() => tap(d.id)}>
              {sel.includes(d.id) && <span className="selck"><Icon n="check" s={14} w={3} /></span>}
              <div className="ch">
                <span style={{ color: '#1a73e8', display: 'flex' }}><Icon n="doc" s={18} /></span>
                <span className="ct">{d.title}</span>
                {!grid && <small className="dt">{new Date(d.opened).toLocaleDateString()}</small>}
                <Btn className="dot" title="More" onClick={e => { e.stopPropagation(); setMenu(menu === d.id ? null : d.id) }}><Icon n="dots" s={18} /></Btn>
              </div>
              {grid && <div className="th">{txt(d.html).slice(0, 260)}{d.offline && <span className="bd"><Icon n="check" s={12} w={3} /></span>}</div>}
              <AnimatePresence>
                {menu === d.id && (
                  <Pop className="cmenu" origin="top right">
                    {!d.deleted && mi('Open', () => A.open(d.id))}
                    {!d.deleted && mi('Rename', () => setModal({ t: 'rename', id: d.id }))}
                    {!d.deleted && mi(d.starred ? 'Unstar' : 'Star', () => A.update(d.id, { starred: !d.starred }))}
                    {!d.deleted && mi('Make a copy', () => A.copy(d.id))}
                    {!d.deleted && mi('Delete', () => A.del(d.id))}
                    {d.deleted && mi('Restore', () => A.restore(d.id))}
                    {d.deleted && mi('Delete forever', () => A.destroy(d.id))}
                  </Pop>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
      <AnimatePresence>{fab && <motion.div key="fs" className="scrim" style={{ zIndex: 30 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} onClick={() => setFab(false)} />}</AnimatePresence>
      <AnimatePresence>
        {fab && (
          <div className="pills" key="pl">
            {[['Import file', 'upload', () => fileRef.current && fileRef.current.click()], ['Choose template', 'tpl', () => setModal({ t: 'tpl' })], ['New document', 'doc', () => A.create()]].map(([l, ic, f], i) => (
              <motion.div key={l} initial={{ opacity: 0, y: 20, scale: 0.8 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.85 }} transition={{ type: 'spring', stiffness: 420, damping: 26, delay: (2 - i) * 0.05 }}>
                <Btn className="pill" onClick={() => { setFab(false); f() }}><Icon n={ic} s={20} />{l}</Btn>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
      <Btn className="fab" title="New" onClick={() => setFab(!fab)}>
        <motion.span style={{ display: 'flex' }} animate={{ rotate: fab ? 135 : 0 }} transition={{ type: 'spring', stiffness: 400, damping: 22 }}><Icon n="plus" s={30} /></motion.span>
      </Btn>
      <AnimatePresence>
        {drawer && <motion.div key="ds" className="scrim" style={{ zIndex: 55 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => setDrawer(false)} />}
        {drawer && (
          <motion.aside key="dr" className="drawer" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ duration: 0.26, ease: 'easeOut' }}>
            <div className="logo"><span className="lg"><Icon n="doc" s={20} c="#fff" /></span>Notex</div>
            {NAV.map(([k, ic, l]) => <Btn key={k} className={'item' + (filter === k ? ' on' : '')} onClick={() => go(k)}><Icon n={ic} />{l}</Btn>)}
            <hr />
            <Btn className="item" onClick={() => { setDrawer(false); setModal({ t: 'settings' }) }}><Icon n="settings" />Settings</Btn>
            <Btn className="item" onClick={() => { setDrawer(false); toast('Help and feedback: help@notex.app') }}><Icon n="help" />Help and feedback</Btn>
            <Btn className="item" onClick={() => { setDrawer(false); toast('Notex Drive is on the way') }}><Icon n="drive" />Notex Drive</Btn>
              <InstallItem className="item" onDone={() => setDrawer(false)} />
          </motion.aside>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {modal && modal.t === 'rename' && mm && <Prompt key="rn" title="Rename" init={mm.title} ok={v => { A.update(mm.id, { title: v.trim() || 'Untitled document' }); setModal(null) }} onClose={() => setModal(null)} />}
        {modal && modal.t === 'tpl' && (
          <Modal key="tp" title="Choose template" onClose={() => setModal(null)}>
            {TPL.map(([n, h]) => <Btn key={n} className="item" onClick={() => { setModal(null); A.create(n === 'Blank' ? 'Untitled document' : n, h) }}><Icon n="doc" />{n}</Btn>)}
          </Modal>
        )}
        {modal && modal.t === 'settings' && (
            <Modal key="st" title="Settings" onClose={() => setModal(null)} actions={<Btn className="txt dk" onClick={() => setModal(null)}>Done</Btn>}>
              <p className="sg">Appearance</p>
              <button className="mi" onClick={togDark}>Dark theme<Switch on={dark} /></button>
              <button className="mi" onClick={() => setG(!grid)}>Grid view by default<Switch on={grid} /></button>
              <p className="sg">Accent color</p>
              <div className="opts">{ACC.map(([n, c]) => <Btn key={n} className="swc" title={n} style={{ background: c || '#333333', outline: (st.accent || '') === c ? '2px solid #888' : '1px solid #ccc' }} onClick={() => setS({ accent: c })} />)}</div>
              <p className="sg">Editor text size</p>
              <div className="opts">{[['Small', 's'], ['Medium', 'm'], ['Large', 'l'], ['Extra large', 'xl']].map(([l, v]) => <Btn key={v} className={'chipb' + (st.fs === v ? ' on' : '')} onClick={() => setS({ fs: v })}>{l}</Btn>)}</div>
              <p className="sg">Editor font</p>
              <div className="opts">{[['Sans', 'sans'], ['Serif', 'serif'], ['Mono', 'mono']].map(([l, v]) => <Btn key={v} className={'chipb' + (st.font === v ? ' on' : '')} onClick={() => setS({ font: v })}>{l}</Btn>)}</div>
              <button className="mi" onClick={() => setS({ spell: !st.spell })}>Spell check by default<Switch on={st.spell !== false} /></button>
              <p className="sg">Behaviour</p>
              <button className="mi" onClick={() => setS({ anim: !st.anim })}>Disable animations<Switch on={!st.anim} /></button>
              <button className="mi" onClick={() => setS({ haptics: !st.haptics })}>Haptic feedback<Switch on={st.haptics !== false} /></button>
              <button className="mi" onClick={() => setS({ toasts: !st.toasts })}>Show notifications<Switch on={st.toasts !== false} /></button>
              <p className="sg">App and data</p>
              <InstallItem className="mi" />
              <StorageRow />
              <button className="mi" onClick={() => { A.clear(); setModal(null) }}>Clear all data</button>
            </Modal>
          )}
      </AnimatePresence>
    </div>
  )
}
