import JSZip from 'jszip'
export const ACCEPT = '.docx,.doc,.wps,.txt,.md,.markdown,.html,.htm,.xml,.csv,.ots,.ods,.pdf,.zip'
const MAX = 15 * 1024 * 1024
const eh = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const ext = n => { const m = /\.([^.\/]+)$/.exec(n || ''); return m ? m[1].toLowerCase() : '' }
const base = n => (n || '').replace(/\.[^.]+$/, '').trim() || 'Imported document'
const dec = b => new TextDecoder('utf-8').decode(b).replace(/^\ufeff/, '')
const para = t => (t.trim() ? '<p>' + eh(t).replace(/\t/g, '&emsp;') + '</p>' : '<p><br></p>')
const fromText = t => t.replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().split('\n').map(para).join('')

async function fromPdf(buf) {
  const m = await import('pdfjs-dist/legacy/build/pdf.js')
  const lib = m.getDocument ? m : m.default
  lib.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/legacy/build/pdf.worker.min.js?url')).default
  const doc = await lib.getDocument({ data: new Uint8Array(buf) }).promise
  const lines = []
  for (let n = 1; n <= doc.numPages; n++) {
    const c = await (await doc.getPage(n)).getTextContent()
    let cur = null
    for (const it of c.items) {
      if (!it.str) continue
      const y = it.transform[5], h = Math.round(it.height || 11)
      if (cur && Math.abs(cur.y - y) < 2) cur.t += it.str
      else { cur = { y, h, t: it.str, pg: n }; lines.push(cur) }
    }
  }
  try { doc.destroy() } catch (e) {}
  const ls = lines.filter(l => l.t.trim())
  if (!ls.length) throw new Error('No selectable text found in this PDF')
  const cnt = {}
  ls.forEach(l => { cnt[l.h] = (cnt[l.h] || 0) + l.t.length })
  const body = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0] || 11
  const ps = []
  ls.forEach((l, i) => {
    const p = ps[ps.length - 1], pv = ls[i - 1]
    if (p && pv && pv.pg === l.pg && Math.abs(pv.h - l.h) < 1 && pv.y - l.y > 0 && pv.y - l.y <= l.h * 1.55 && l.h <= body * 1.3) p.t += ' ' + l.t.trim()
    else ps.push({ h: l.h, t: l.t.trim() })
  })
  return ps.map(p => { const r = p.h / body, t = eh(p.t); return r > 1.7 ? '<h1>' + t + '</h1>' : r > 1.45 ? '<h2>' + t + '</h2>' : r > 1.25 ? '<h3>' + t + '</h3>' : '<p>' + t + '</p>' }).join('')
}

function clean(root) {
  root.querySelectorAll('script,style,meta,link,iframe,object,embed,form,img,video,audio,svg,base,noscript,title,head,button,select,textarea').forEach(n => n.remove())
  const w = root.ownerDocument.createTreeWalker(root, 128), cs = []
  while (w.nextNode()) cs.push(w.currentNode)
  cs.forEach(c => c.remove())
  root.querySelectorAll('*').forEach(n => {
    for (const a of Array.from(n.attributes)) {
      const k = a.name.toLowerCase(), v = a.value
      const keep = k === 'href' ? !/^\s*(javascript|data|vbscript):/i.test(v) : (k === 'title' || k === 'type' || k === 'checked' || (k === 'class' && /^(ck|cmt|tbl)$/.test(v)))
      if (!keep) n.removeAttribute(a.name)
    }
    if (n.tagName === 'INPUT' && n.getAttribute('type') !== 'checkbox') n.remove()
  })
  return root.innerHTML
}
const fromHtml = s => clean(new DOMParser().parseFromString(s, 'text/html').body) || '<p><br></p>'

const inl = s => eh(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/__([^_]+)__/g, '<b>$1</b>')
  .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>')
  .replace(/~~([^~]+)~~/g, '<s>$1</s>')
  .replace(/&lt;u&gt;(.*?)&lt;\/u&gt;/g, '<u>$1</u>')
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => (/^\s*(javascript|data|vbscript):/i.test(u) ? t : '<a href="' + u + '">' + t + '</a>'))
const LI = /^\s*(?:[-*+]|\d+[.)])\s+/
const HR = /^\s*([-*_])(\s*\1){2,}\s*$/
const isBlock = l => /^#{1,6}\s/.test(l) || LI.test(l) || /^\s*>/.test(l) || /^\s*\|/.test(l) || HR.test(l)
function fromMd(src) {
  const L = src.replace(/\r\n?/g, '\n').split('\n')
  let o = '', i = 0
  while (i < L.length) {
    const l = L[i]
    let m
    if (!l.trim()) { i++; continue }
    if ((m = /^(#{1,6})\s+(.*)$/.exec(l))) { const n = Math.min(m[1].length, 3); o += '<h' + n + '>' + inl(m[2].replace(/\s+#+\s*$/, '').trim()) + '</h' + n + '>'; i++; continue }
    if (HR.test(l)) { o += '<hr>'; i++; continue }
    if (/^\s*>/.test(l)) { const b = []; while (i < L.length && /^\s*>/.test(L[i])) b.push(inl(L[i++].replace(/^\s*>\s?/, ''))); o += '<blockquote>' + b.join('<br>') + '</blockquote>'; continue }
    if (/^\s*\|/.test(l)) {
      const rows = []
      while (i < L.length && /^\s*\|/.test(L[i])) { const r = L[i++]; if (/^\s*\|?[\s:|-]+\|?\s*$/.test(r) && r.includes('-')) continue; rows.push(r.trim().replace(/^\||\|$/g, '').split('|').map(c => inl(c.trim()) || '&nbsp;')) }
      o += '<table class="tbl">' + rows.map(r => '<tr>' + r.map(c => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</table><p><br></p>'
      continue
    }
    if (LI.test(l)) {
      const ol = /^\s*\d/.test(l), it = []
      while (i < L.length && LI.test(L[i])) { const x = L[i++].replace(LI, ''), c = /^\[([ xX])\]\s*(.*)$/.exec(x); it.push(c ? '<input type="checkbox"' + (c[1] === ' ' ? '' : ' checked') + '>&nbsp;' + inl(c[2]) : inl(x)) }
      o += (ol ? '<ol>' : '<ul>') + it.map(x => '<li>' + x + '</li>').join('') + (ol ? '</ol>' : '</ul>')
      continue
    }
    const b = []
    while (i < L.length && L[i].trim() && !isBlock(L[i])) b.push(inl(L[i++].trim()))
    if (!b.length) { b.push(inl(l)); i++ }
    o += '<p>' + b.join('<br>') + '</p>'
  }
  return o || '<p><br></p>'
}

async function fromDocx(buf) {
  const z = await JSZip.loadAsync(buf), f = z.file('word/document.xml')
  if (!f) throw new Error('This is not a valid .docx file')
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
  const x = new DOMParser().parseFromString(await f.async('string'), 'application/xml')
  const on = (e, n) => { const c = e && e.getElementsByTagNameNS(W, n)[0]; if (!c) return false; const v = c.getAttributeNS(W, 'val'); return !(v === '0' || v === 'false' || v === 'none') }
  let o = '', cur = null
  const close = () => { if (cur) { o += '</' + cur + '>'; cur = null } }
  for (const p of Array.from(x.getElementsByTagNameNS(W, 'p'))) {
    const st = p.getElementsByTagNameNS(W, 'pStyle')[0], sid = st ? (st.getAttributeNS(W, 'val') || '') : ''
    let h = ''
    for (const r of Array.from(p.getElementsByTagNameNS(W, 'r'))) {
      let t = ''
      for (const c of Array.from(r.childNodes)) { const n = c.localName; if (n === 't') t += eh(c.textContent); else if (n === 'br') t += '<br>'; else if (n === 'tab') t += '&emsp;' }
      if (!t) continue
      const pr = r.getElementsByTagNameNS(W, 'rPr')[0]
      if (on(pr, 'b')) t = '<b>' + t + '</b>'
      if (on(pr, 'i')) t = '<i>' + t + '</i>'
      if (on(pr, 'u')) t = '<u>' + t + '</u>'
      if (on(pr, 'strike')) t = '<s>' + t + '</s>'
      h += t
    }
    const plain = h.replace(/<[^>]+>/g, '').replace(/&emsp;/g, ' ').trim()
    const hm = /^heading\s?(\d)/i.exec(sid)
    if (hm || /^title$/i.test(sid)) { close(); const n = Math.min(hm ? +hm[1] : 1, 3); o += '<h' + n + '>' + (h || '<br>') + '</h' + n + '>'; continue }
    const li = sid === 'ListParagraph' || !!p.getElementsByTagNameNS(W, 'numPr')[0]
    if (li && plain) {
      const kind = /^\d+[.)]\s/.test(plain) ? 'ol' : 'ul'
      h = h.replace(/^(?:\u2022|\u00b7|\d+[.)])\s+/, '')
      if (cur !== kind) { close(); o += '<' + kind + '>'; cur = kind }
      o += '<li>' + h + '</li>'
      continue
    }
    close()
    if (/^[\u2610\u2611]/.test(plain)) { o += '<div class="ck"><input type="checkbox"' + (plain[0] === '\u2611' ? ' checked' : '') + '>&nbsp;' + h.replace(/^[\u2610\u2611]\s*/, '') + '</div>'; continue }
    o += h ? '<p>' + h + '</p>' : '<p><br></p>'
  }
  close()
  return o || '<p><br></p>'
}

function fromXml(s) {
  const x = new DOMParser().parseFromString(s, 'application/xml')
  if (x.getElementsByTagName('parsererror').length) return fromText(s)
  const h = x.getElementsByTagName('html')[0]
  if (h && h.textContent.trim()) return fromHtml(h.textContent)
  const ps = Array.from(x.getElementsByTagName('p'))
  return fromText(ps.length ? ps.map(p => p.textContent).join('\n') : x.documentElement.textContent)
}

function csvRows(s) {
  const rows = []
  let r = [], c = '', q = false
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (q) { if (ch === '"') { if (s[i + 1] === '"') { c += '"'; i++ } else q = false } else c += ch }
    else if (ch === '"') q = true
    else if (ch === ',' || ch === ';') { r.push(c); c = '' }
    else if (ch === '\n') { r.push(c); rows.push(r); r = []; c = '' }
    else if (ch !== '\r') c += ch
  }
  if (c !== '' || r.length) { r.push(c); rows.push(r) }
  return rows
}
function fromCsv(s) {
  const rows = csvRows(s)
  if (Math.max(0, ...rows.map(r => r.length)) > 1) return '<table class="tbl">' + rows.map(r => '<tr>' + r.map(c => '<td>' + (eh(c) || '&nbsp;') + '</td>').join('') + '</tr>').join('') + '</table><p><br></p>'
  return fromText(rows.map(r => r[0] || '').join('\n'))
}

async function fromOds(buf) {
  const z = await JSZip.loadAsync(buf), f = z.file('content.xml')
  if (!f) throw new Error('This is not a valid OpenDocument file')
  const x = new DOMParser().parseFromString(await f.async('string'), 'application/xml')
  const T = 'urn:oasis:names:tc:opendocument:xmlns:table:1.0'
  const rows = Array.from(x.getElementsByTagNameNS(T, 'table-row')).map(r => Array.from(r.getElementsByTagNameNS(T, 'table-cell')).map(c => c.textContent).join('\t').trim())
  return fromText(rows.join('\n'))
}

async function fromZip(buf) {
  const z = await JSZip.loadAsync(buf)
  const names = Object.keys(z.files).filter(n => !z.files[n].dir && !/(^|\/)(__MACOSX\/|\.)/.test(n))
  for (const e of ['html', 'docx', 'md', 'markdown', 'doc', 'wps', 'txt', 'xml', 'csv', 'ots', 'pdf']) {
    const n = names.find(x => ext(x) === e)
    if (n) return conv(n, await z.file(n).async('arraybuffer'))
  }
  throw new Error('No supported files found inside this ZIP')
}

async function conv(name, buf) {
  const e = ext(name), h = new Uint8Array(buf.slice(0, 4))
  const pk = h[0] === 0x50 && h[1] === 0x4b, ole = h[0] === 0xd0 && h[1] === 0xcf
  switch (e) {
    case 'docx': return fromDocx(buf)
    case 'doc': case 'wps':
      if (pk) return fromDocx(buf)
      if (ole) throw new Error('Binary .' + e + ' files are not supported. Save it as .docx, .html or .txt first')
      return fromHtml(dec(buf))
    case 'html': case 'htm': return fromHtml(dec(buf))
    case 'md': case 'markdown': return fromMd(dec(buf))
    case 'txt': return fromText(dec(buf))
    case 'xml': return fromXml(dec(buf))
    case 'csv': return fromCsv(dec(buf))
    case 'ots': case 'ods': return fromOds(buf)
    case 'pdf': return fromPdf(buf)
    case 'zip': return fromZip(buf)
    default: throw new Error('Unsupported file type: .' + e)
  }
}

export async function importFile(file) {
  if (file.size > MAX) throw new Error('File is too large (max 15 MB)')
  const html = await conv(file.name, await file.arrayBuffer())
  return { title: base(file.name), html: html || '<p><br></p>' }
}
