import { useState, useRef, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Btn, Icon, Pop, Modal, Prompt, Switch, esc, eh, AnimNum } from './ui.jsx'
import ExportSheet from './ExportSheet.jsx'
import { getS } from './settings.js'
const COL = ['#000000', '#d93025', '#e37400', '#188038', '#1a73e8', '#9334e6', '#5f6368']
const HI = ['#fff475', '#ccff90', '#a7ffeb', '#cbf0f8', '#fdcfe8', '#e8eaed', '#ffffff']
const CMDS = [['bold', 'b'], ['italic', 'i'], ['underline', 'u'], ['strikeThrough', 's'], ['insertUnorderedList', 'ul'], ['insertOrderedList', 'ol']]
export default function Editor({ doc, A, toast }) {
  const ref = useRef(), timer = useRef(), dirty = useRef(false), htmlRef = useRef(doc.html), titleRef = useRef(doc.title), sel = useRef(), aux = useRef()
  const [title, setTitle] = useState(doc.title)
  const [status, setStatus] = useState('saved')
  const [act, setAct] = useState({})
  const [pop, setPop] = useState(null)
  const [menu, setMenu] = useState(false)
  const [sub, setSub] = useState(null)
  const [opt, setOpt] = useState({ print: true, view: false, suggest: false, spell: getS().spell !== false, wc: false, color: '#ffffff', margin: 24 })
  const [find, setFind] = useState(null)
  const [modal, setModal] = useState(null)
  const [stats, setStats] = useState({ w: 0, c: 0 })
  const [fc, setFc] = useState('#000000')
  const [hc, setHc] = useState('#fff475')
  const stat = () => { const t = (ref.current ? ref.current.innerText : '').trim(); setStats({ w: t ? t.split(/\s+/).length : 0, c: t.length }) }
  const flush = () => {
    clearTimeout(timer.current)
    if (!dirty.current) return
    dirty.current = false
    A.update(doc.id, { title: titleRef.current || 'Untitled document', html: htmlRef.current, modified: Date.now() })
    setStatus('saved')
  }
  const queue = () => {
    dirty.current = true
    if (ref.current) htmlRef.current = ref.current.innerHTML
    setStatus('saving'); clearTimeout(timer.current)
    timer.current = setTimeout(flush, 800); clearTimeout(aux.current); aux.current = setTimeout(() => { stat(); chkUr() }, 300)
  }
  useEffect(() => {
    ref.current.innerHTML = doc.html; stat()
    if (!doc.html) ref.current.focus()
    const sc = () => {
      if (!ref.current || !ref.current.contains(document.getSelection().anchorNode)) return
      const o = {}; CMDS.forEach(([c, k]) => { try { o[k] = document.queryCommandState(c) } catch {} }); setAct(o); chkUr()
    }
    let rq = 0; const sc2 = () => { if (rq) return; rq = requestAnimationFrame(() => { rq = 0; sc() }) }; document.addEventListener('selectionchange', sc2)
    return () => { document.removeEventListener('selectionchange', sc2); flush() }
  }, [])
  const exec = (c, v) => { ref.current.focus(); document.execCommand(c, false, v); queue() }
  const back = () => { flush(); A.back() }
  const openPop = k => e => { const x = Math.max(8, Math.min(e.currentTarget.getBoundingClientRect().left, window.innerWidth - 240)); setPop(pop && pop.k === k ? null : { k, x }) }
  const tb = (child, f, a, t) => <Btn key={t} className={'tb' + (a ? ' on' : '')} title={t} animate={{ scale: a ? [1, 1.18, 1] : 1 }} onClick={f}>{child}</Btn>
  const mi = (l, f, keep) => <button className="mi" onClick={() => { if (!keep) setMenu(false); f() }}>{l}</button>
  const tg = (l, on, f) => <button className="mi" onClick={f}>{l}<Switch on={on} /></button>
  const cm = () => setModal(null)
  const [sheet, setSheet] = useState(false)
  const [urs, setUrs] = useState({ u: false, r: false })
  const chkUr = () => { try { setUrs({ u: document.queryCommandEnabled('undo'), r: document.queryCommandEnabled('redo') }) } catch {} }
  const plain = () => (ref.current ? ref.current.innerText : '').trim()
  const share = async () => { try { if (navigator.share) await navigator.share({ title: titleRef.current, text: plain() }); else { await navigator.clipboard.writeText(plain()); toast('Copied to clipboard') } } catch { toast('Share cancelled') } }
  const email = () => { window.location.href = 'mailto:?subject=' + encodeURIComponent(titleRef.current || 'Untitled document') + '&body=' + encodeURIComponent(plain().slice(0, 1800)) }
  const cnt = () => find && find.q && ref.current ? (ref.current.textContent.match(new RegExp(esc(find.q), 'gi')) || []).length : 0
  const next = () => { if (find.q) { ref.current.focus(); window.find(find.q, false, false, true) } }
  const rep = () => {
    if (window.getSelection().toString().toLowerCase() === find.q.toLowerCase() && find.q) { document.execCommand('insertText', false, find.r); queue() }
    next()
  }
  const repAll = () => {
    if (!find.q) return
    const w = document.createTreeWalker(ref.current, NodeFilter.SHOW_TEXT), ns = []
    while (w.nextNode()) ns.push(w.currentNode)
    const re = new RegExp(esc(find.q), 'gi'); ns.forEach(n => { n.nodeValue = n.nodeValue.replace(re, () => find.r) })
    queue(); toast('Replaced all')
  }
  const comment = () => { const s = window.getSelection(); sel.current = s.rangeCount ? s.getRangeAt(0).cloneRange() : null; setModal('comment') }
  const addComment = v => {
    cm(); const r = sel.current
    if (!r || !r.toString()) return toast('Select text to comment on')
    const s = window.getSelection(); ref.current.focus(); s.removeAllRanges(); s.addRange(r)
    document.execCommand('insertHTML', false, '<span class="cmt" title="' + eh(v) + '">' + eh(r.toString()) + '</span>'); queue(); toast('Comment added')
  }
  const suggest = () => { const v = !opt.suggest; setOpt({ ...opt, suggest: v }); ref.current.focus(); document.execCommand('foreColor', false, v ? '#1a73e8' : '#000000'); toast(v ? 'Suggesting: new text is blue' : 'Editing mode') }
  const heads = () => ref.current ? [...ref.current.querySelectorAll('h1,h2,h3')] : []
  const when = t => new Date(t).toLocaleString()
  const Modals = () => {
    if (modal === 'comment') return <Prompt key="c" title="Add comment" ok={addComment} onClose={cm} label="Comment" />
    if (modal === 'tabs') return <Modal key="t" title="Document tabs" onClose={cm} actions={<Btn className="txt dk" onClick={cm}>Close</Btn>}><div className="mi"><b>Tab 1</b><small>current</small></div></Modal>
    if (modal === 'outline') return (
      <Modal key="o" title="Document outline" onClose={cm} actions={<Btn className="txt dk" onClick={cm}>Close</Btn>}>
        {heads().length ? heads().map((h, i) => <button key={i} className="mi" style={{ paddingLeft: 16 + (+h.tagName[1] - 1) * 14 }} onClick={() => { h.scrollIntoView({ behavior: 'smooth', block: 'center' }); cm() }}>{h.textContent || '(empty)'}</button>) : <p className="empty">Add headings (Format text) to build an outline</p>}
      </Modal>
    )
    if (modal === 'page') return (
      <Modal key="p" title="Page setup" onClose={cm} actions={<Btn className="txt dk" onClick={cm}>Done</Btn>}>
        <p className="lbl">Page color</p>
        <div className="sws">{['#ffffff', '#fff8e1', '#e8f5e9', '#e3f2fd', '#eeeeee'].map(c => <Btn key={c} className="swc" style={{ background: c, outline: opt.color === c ? '2px solid #333' : '1px solid #ccc' }} onClick={() => setOpt({ ...opt, color: c })} />)}</div>
        <p className="lbl">Margins</p>
        <div className="sws">{[['Narrow', 10], ['Normal', 24], ['Wide', 40]].map(([l, m]) => <Btn key={l} className={'chipb' + (opt.margin === m ? ' on' : '')} onClick={() => setOpt({ ...opt, margin: m })}>{l}</Btn>)}</div>
      </Modal>
    )
    if (modal === 'words') return (
      <Modal key="w" title="Word count" onClose={cm} actions={<Btn className="txt dk" onClick={cm}>Close</Btn>}>
        <div className="mi"><span>Words</span><b><AnimNum v={stats.w} /></b></div>
        <div className="mi"><span>Characters</span><b>{stats.c}</b></div>
        <div className="mi"><span>Reading time</span><b>{Math.max(1, Math.ceil(stats.w / 200))} min</b></div>
      </Modal>
    )
    if (modal === 'details') return (
      <Modal key="d" title="Details" onClose={cm} actions={<Btn className="txt dk" onClick={cm}>Close</Btn>}>
        {[['Title', title || 'Untitled document'], ['Owner', 'Me'], ['Created', when(doc.created)], ['Modified', when(doc.modified)], ['Opened', when(doc.opened)], ['Words', stats.w], ['Size', (new Blob([htmlRef.current]).size / 1024).toFixed(1) + ' KB']].map(([a, b]) => <div className="mi" key={a}><span>{a}</span><b style={{ fontSize: 13 }}>{b}</b></div>)}
      </Modal>
    )
    return null
  }
  return (
    <div className="ed-screen" onClick={() => pop && setPop(null)}>
      <div className="eh">
        <Btn className="chk" title="Save and close" onClick={back}><Icon n="check" s={22} w={2.6} /></Btn>
        <div className="tt">
          <input value={title} onChange={e => { setTitle(e.target.value); titleRef.current = e.target.value; queue() }} placeholder="Untitled document" />
          <div className="stt"><AnimatePresence mode="wait" initial={false}><motion.span key={status} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.15 }}>{status === 'saving' ? 'Saving…' : 'All changes saved'}</motion.span></AnimatePresence></div>
        </div>
        <Btn className={'ib' + (urs.u ? '' : ' dis')} title="Undo" onClick={() => exec('undo')}><Icon n="undo" s={20} /></Btn>
        <Btn className={'ib' + (urs.r ? '' : ' dis')} title="Redo" onClick={() => exec('redo')}><Icon n="redo" s={20} /></Btn>
        <Btn className="ib" title="Insert" onClick={e => { e.stopPropagation(); setPop(pop && pop.k === 'plus' ? null : { k: 'plus' }) }}><Icon n="plus" s={20} /></Btn>
        <Btn className="ib" title="Comment" onClick={comment}><Icon n="comment" s={20} /></Btn>
        <Btn className="ib" title="More" onClick={() => { setMenu(true); setSub(null) }}><Icon n="dots" s={20} /></Btn>
      </div>
      <AnimatePresence>
        {find && (
          <motion.div key="fb" className="findbar" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="fr"><input autoFocus placeholder="Find" value={find.q} onChange={e => setFind({ ...find, q: e.target.value })} /><small>{cnt()}</small><Btn className="txt" onClick={next}>Next</Btn><Btn className="ib" onClick={() => setFind(null)}><Icon n="x" s={18} /></Btn></div>
            <div className="fr"><input placeholder="Replace with" value={find.r} onChange={e => setFind({ ...find, r: e.target.value })} /><Btn className="txt" onClick={rep}>Replace</Btn><Btn className="txt" onClick={repAll}>All</Btn></div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="body">
        <div className={'page' + (opt.print ? ' paper' : '')} style={{ background: opt.color, padding: opt.margin }}>
          <div ref={ref} className="ed" contentEditable={!opt.view} suppressContentEditableWarning spellCheck={opt.spell} onInput={queue} onClick={e => { const t = e.target; if (t.type === 'checkbox') { t.checked ? t.setAttribute('checked', '') : t.removeAttribute('checked'); queue() } }} />
        </div>
      </div>
      {opt.wc && <div className="chip"><AnimNum v={stats.w} />&nbsp;words</div>}
      <div className="toolbar" onMouseDown={e => e.preventDefault()}>
        {tb(<b>B</b>, () => exec('bold'), act.b, 'Bold')}
        {tb(<i style={{ fontFamily: 'serif' }}>I</i>, () => exec('italic'), act.i, 'Italic')}
        {tb(<u>U</u>, () => exec('underline'), act.u, 'Underline')}
        {tb(<Icon n="strike" />, () => exec('strikeThrough'), act.s, 'Strikethrough')}
        {tb(<span className="Acol" style={{ borderBottomColor: fc }}>A</span>, openPop('color'), pop && pop.k === 'color', 'Text color')}
        {tb(<span className="hl"><Icon n="hi" s={20} /><i style={{ background: hc }} /></span>, openPop('hi'), pop && pop.k === 'hi', 'Highlight')}
        {tb(<><Icon n="align" /><Icon n="caret" s={14} /></>, openPop('align'), pop && pop.k === 'align', 'Align')}
        {tb(<Icon n="list" />, () => exec('insertUnorderedList'), act.ul, 'Bullet list')}
        {tb(<Icon n="checklist" />, () => exec('insertHTML', '<div class="ck"><input type="checkbox">&nbsp;</div>'), false, 'Checklist')}
        {tb(<Icon n="ol" />, () => exec('insertOrderedList'), act.ol, 'Numbered list')}
        {tb(<Icon n="format" />, openPop('fmt'), pop && pop.k === 'fmt', 'Format text')}
      </div>
      <AnimatePresence>
        {pop && (
          <Pop key={pop.k} className={'tpop ' + pop.k} origin={pop.k === 'plus' ? 'top right' : 'bottom left'} style={pop.k === 'plus' ? {} : { left: pop.x }}>
            <div onMouseDown={e => e.preventDefault()} onClick={e => e.stopPropagation()}>
              {pop.k === 'color' && <div className="sws">{COL.map(c => <Btn key={c} className="swc" style={{ background: c }} onClick={() => { setFc(c); exec('foreColor', c); setPop(null) }} />)}</div>}
              {pop.k === 'hi' && <div className="sws">{HI.map(c => <Btn key={c} className="swc" style={{ background: c, border: '1px solid #ccc' }} onClick={() => { setHc(c); exec('hiliteColor', c); setPop(null) }} />)}</div>}
              {pop.k === 'align' && <div className="sws">{[['Left', 'justifyLeft'], ['Center', 'justifyCenter'], ['Right', 'justifyRight'], ['Justify', 'justifyFull']].map(([l, c]) => <Btn key={c} className="chipb" onClick={() => { exec(c); setPop(null) }}>{l}</Btn>)}</div>}
              {pop.k === 'fmt' && [['Normal text', 'P'], ['Heading 1', 'H1'], ['Heading 2', 'H2'], ['Heading 3', 'H3']].map(([l, b]) => <button key={b} className="mi" onClick={() => { exec('formatBlock', b); setPop(null) }}>{l}</button>)}
              {pop.k === 'fmt' && <button className="mi" onClick={() => { exec('removeFormat'); setPop(null) }}>Clear formatting</button>}
              {pop.k === 'plus' && <>
                <button className="mi" onClick={() => { exec('insertHorizontalRule'); setPop(null) }}>Divider</button>
                <button className="mi" onClick={() => { exec('insertText', new Date().toLocaleDateString()); setPop(null) }}>Today's date</button>
                <button className="mi" onClick={() => { exec('insertHTML', '<table class="tbl"><tr><td>&nbsp;</td><td>&nbsp;</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td></tr></table><p><br></p>'); setPop(null) }}>Table</button>
              </>}
            </div>
          </Pop>
        )}
      </AnimatePresence>
      {menu && <div className="scrim clear" style={{ zIndex: 85 }} onClick={() => setMenu(false)} />}
      <AnimatePresence>
        {menu && (
          <Pop key="menu" className="menu" origin="top right">
            {tg('Print layout', opt.print, () => setOpt({ ...opt, print: !opt.print }))}
            {tg('Viewing mode', opt.view, () => { setOpt({ ...opt, view: !opt.view }); toast(opt.view ? 'Editing enabled' : 'Read-only') })}
            {tg('Suggest changes', opt.suggest, suggest)}
            <hr />
            {mi('Document tabs', () => setModal('tabs'))}
            {mi('Document outline', () => setModal('outline'))}
            {mi('Find and replace', () => setFind({ q: '', r: '' }))}
            {tg('Spell check', opt.spell, () => setOpt({ ...opt, spell: !opt.spell }))}
            {mi('Page setup', () => setModal('page'))}
            {mi(<>Word count<Icon n="chev" s={16} /></>, () => setSub(sub === 'wc' ? null : 'wc'), true)}
            {sub === 'wc' && <div className="subm">{mi('Show word count', () => setModal('words'))}{tg('Display while typing', opt.wc, () => setOpt({ ...opt, wc: !opt.wc }))}</div>}
            {mi('Expand all headings', () => toast('All headings expanded'))}
            <hr />
            {mi('Make a copy', () => { flush(); A.copy(doc.id) })}
            {mi(<>Share and export<Icon n="chev" s={16} /></>, () => setSub(sub === 'sh' ? null : 'sh'), true)}
            {sub === 'sh' && <div className="subm">{mi('Share', share)}{mi('Email', email)}{mi('Download as…', () => setSheet(true))}</div>}
            {mi('Add-ons', () => toast('No add-ons installed'))}
            {mi('Move', () => toast('Moved to My Drive'))}
            {tg('Available offline', doc.offline, () => { A.update(doc.id, { offline: !doc.offline }); toast(doc.offline ? 'Offline removed' : 'Available offline') })}
            {tg('Star', doc.starred, () => { A.update(doc.id, { starred: !doc.starred }); toast(doc.starred ? 'Unstarred' : 'Starred') })}
            {mi('Details', () => setModal('details'))}
            {mi('Help and feedback', () => toast('Help and feedback: help@notex.app'))}
          </Pop>
        )}
      </AnimatePresence>
      <AnimatePresence>{sheet && <ExportSheet key="xs" getDoc={() => ({ title: titleRef.current || 'Untitled document', html: ref.current ? ref.current.innerHTML : htmlRef.current })} onClose={() => setSheet(false)} toast={toast} />}</AnimatePresence>
      <AnimatePresence>{Modals()}</AnimatePresence>
    </div>
  )
}
