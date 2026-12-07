import JSZip from 'jszip'
export const FORMATS = [
  { ext: 'pdf', label: 'PDF document', icon: 'doc' },
  { ext: 'docx', label: 'Microsoft Word', icon: 'doc' },
  { ext: 'doc', label: 'Word 97-2003', icon: 'doc' },
  { ext: 'txt', label: 'Plain text', icon: 'list' },
  { ext: 'md', label: 'Markdown', icon: 'list' },
  { ext: 'markdown', label: 'Markdown', icon: 'list' },
  { ext: 'wps', label: 'WPS Writer', icon: 'doc' },
  { ext: 'xml', label: 'XML document', icon: 'tpl' },
  { ext: 'html', label: 'Web page', icon: 'tpl' },
  { ext: 'ots', label: 'OpenDocument sheet', icon: 'grid' },
  { ext: 'csv', label: 'CSV rows', icon: 'grid' },
  { ext: 'zip', label: 'All formats (ZIP)', icon: 'folder' }
]
const cl = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
const xe = s => cl(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const T = (s, type) => new Blob([s], { type: type + ';charset=utf-8' })
export const safeName = t => String(t || '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '_').trim().slice(0, 80) || 'Untitled document'
const BL = ['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'TR', 'BLOCKQUOTE', 'UL', 'OL']

export function toText(html) {
  const d = document.createElement('div'); d.innerHTML = html || ''
  let out = ''
  const walk = n => {
    if (n.nodeType === 3) { out += n.nodeValue; return }
    if (n.nodeType !== 1) return
    const t = n.tagName
    if (t === 'BR') { out += '\n'; return }
    if (t === 'INPUT') { out += n.hasAttribute('checked') ? '[x] ' : '[ ] '; return }
    if (t === 'HR') { out += '\n---\n'; return }
    n.childNodes.forEach(walk)
    if (t === 'TD' || t === 'TH') out += '\t'
    if (BL.includes(t) && !out.endsWith('\n')) out += '\n'
  }
  d.childNodes.forEach(walk)
  return out.replace(/\u00a0/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim()
}

export function toMd(html) {
  const d = document.createElement('div'); d.innerHTML = html || ''
  const w = (s, m) => { const t = s.trim(); return t ? s.replace(t, () => m + t + m) : s }
  const md = n => {
    if (n.nodeType === 3) return n.nodeValue.replace(/\u00a0/g, ' ')
    if (n.nodeType !== 1) return ''
    const t = n.tagName, k = () => [...n.childNodes].map(md).join('')
    if (/^H[1-6]$/.test(t)) return '\n' + '#'.repeat(+t[1]) + ' ' + k().trim() + '\n\n'
    if (t === 'B' || t === 'STRONG') return w(k(), '**')
    if (t === 'I' || t === 'EM') return w(k(), '*')
    if (t === 'S' || t === 'STRIKE' || t === 'DEL') return w(k(), '~~')
    if (t === 'U') return '<u>' + k() + '</u>'
    if (t === 'A') return '[' + k() + '](' + (n.getAttribute('href') || '') + ')'
    if (t === 'BR') return '\n'
    if (t === 'HR') return '\n---\n\n'
    if (t === 'INPUT') return n.hasAttribute('checked') ? '- [x] ' : '- [ ] '
    if (t === 'UL' || t === 'OL') {
      let i = 0
      return [...n.children].map(li => { i++; const s = md(li).trim().split('\n').map((l, j) => j ? '  ' + l : l).join('\n'); return (t === 'OL' ? i + '. ' : '- ') + s + '\n' }).join('') + '\n'
    }
    if (t === 'BLOCKQUOTE') return '> ' + k().trim().replace(/\n/g, '\n> ') + '\n\n'
    if (t === 'TABLE') {
      const rows = [...n.querySelectorAll('tr')].map(r => '| ' + [...r.children].map(c => md(c).trim().replace(/\|/g, '\\|') || ' ').join(' | ') + ' |')
      if (rows.length) rows.splice(1, 0, '| ' + Array(n.querySelector('tr').children.length).fill('---').join(' | ') + ' |')
      return '\n' + rows.join('\n') + '\n\n'
    }
    if (t === 'DIV' && n.classList.contains('ck')) return k().trim() + '\n'
    if (t === 'P' || t === 'DIV') { const s = k(); return s.trim() ? s + '\n\n' : '\n' }
    return k()
  }
  return [...d.childNodes].map(md).join('').replace(/\n{3,}/g, '\n\n').trim() + '\n'
}

function paras(html) {
  const d = document.createElement('div'); d.innerHTML = html || ''
  const out = []; let cur = null
  const nw = st => { cur = { style: st || '', runs: [] }; out.push(cur) }
  const walk = (n, f, st) => {
    if (n.nodeType === 3) { const t = n.nodeValue.replace(/\u00a0/g, ' '); if (!t || (!cur && !t.trim())) return; if (!cur) nw(st); cur.runs.push({ t, ...f }); return }
    if (n.nodeType !== 1) return
    const t = n.tagName, g = { ...f }
    if (t === 'B' || t === 'STRONG') g.b = 1
    if (t === 'I' || t === 'EM') g.i = 1
    if (t === 'U') g.u = 1
    if (t === 'S' || t === 'STRIKE' || t === 'DEL') g.s = 1
    const kids = (x, s) => x.childNodes.forEach(c => walk(c, g, s))
    if (t === 'BR') { if (cur && cur.runs.length) cur.runs.push({ br: 1 }); return }
    if (t === 'INPUT') { if (!cur) nw(st); cur.runs.push({ t: n.hasAttribute('checked') ? '\u2611 ' : '\u2610 ' }); return }
    if (t === 'HR') { cur = null; nw(); cur.runs.push({ t: '\u2014\u2014\u2014\u2014\u2014' }); cur = null; return }
    if (/^H[1-3]$/.test(t)) { cur = null; const n0 = out.length; kids(n, 'Heading' + t[1]); if (out.length === n0) nw('Heading' + t[1]); cur = null; return }
    if (t === 'UL' || t === 'OL') {
      cur = null; let i = 0
      ;[...n.children].forEach(li => { i++; nw('ListParagraph'); cur.runs.push({ t: t === 'OL' ? i + '. ' : '\u2022 ' }); li.childNodes.forEach(c => walk(c, g, 'ListParagraph')); cur = null })
      return
    }
    if (['P', 'DIV', 'BLOCKQUOTE', 'TR', 'TABLE', 'PRE'].includes(t)) { cur = null; const n0 = out.length; kids(n, st); if (out.length === n0) nw(st); cur = null; return }
    if (t === 'TD' || t === 'TH') { kids(n, st); if (cur) cur.runs.push({ t: '\u2003' }); return }
    kids(n, st)
  }
  d.childNodes.forEach(c => walk(c, {}, ''))
  out.forEach(p => { while (p.runs.length && p.runs[p.runs.length - 1].br) p.runs.pop() })
  return out.length ? out : [{ style: '', runs: [] }]
}

const MAP = { '\u2018': "'", '\u2019': "'", '\u201c': '"', '\u201d': '"', '\u2013': '-', '\u2014': '-', '\u2026': '...', '\u2022': '-', '\u2611': '[x]', '\u2610': '[ ]', '\u2003': '  ' }
const latin = s => s.replace(/[^\x00-\xff]/g, c => MAP[c] || '?')

async function pdf(title, html) {
  const { jsPDF } = await import('jspdf')
  const d = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = d.internal.pageSize.getWidth(), H = d.internal.pageSize.getHeight(), M = 56, mw = W - M * 2
  let y = M
  d.setProperties({ title })
  paras(html).forEach(p => {
    const h = /^Heading(\d)$/.exec(p.style)
    const size = h ? [0, 22, 18, 15][+h[1]] : 11
    const bold = !!h || (p.runs.length > 0 && p.runs.every(r => r.b))
    const indent = p.style === 'ListParagraph' ? 14 : 0
    const txt = latin(p.runs.map(r => r.br ? '\n' : r.t).join(''))
    d.setFont('helvetica', bold ? 'bold' : 'normal'); d.setFontSize(size)
    const lh = size * 1.35
    const lines = txt === '' ? [''] : d.splitTextToSize(txt, mw - indent)
    if (h) y += 6
    lines.forEach(l => {
      if (y + lh > H - M) { d.addPage(); y = M }
      if (l) d.text(l, M + indent, y + size)
      y += lh
    })
    y += 4
  })
  return d.output('blob')
}

const run = r => {
  if (r.br) return '<w:r><w:br/></w:r>'
  return '<w:r><w:rPr>' + (r.b ? '<w:b/>' : '') + (r.i ? '<w:i/>' : '') + (r.s ? '<w:strike/>' : '') + (r.u ? '<w:u w:val="single"/>' : '') + '</w:rPr><w:t xml:space="preserve">' + xe(r.t) + '</w:t></w:r>'
}
async function docx(title, html) {
  const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  const body = paras(html).map(p => '<w:p><w:pPr>' + (p.style ? '<w:pStyle w:val="' + p.style + '"/>' : '') + '</w:pPr>' + p.runs.map(run).join('') + '</w:p>').join('')
  const hs = (id, nm, sz, lvl) => '<w:style w:type="paragraph" w:styleId="' + id + '"><w:name w:val="' + nm + '"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="120"/><w:outlineLvl w:val="' + lvl + '"/></w:pPr><w:rPr><w:b/><w:sz w:val="' + sz + '"/></w:rPr></w:style>'
  const styles = H + '<w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' + hs('Heading1', 'heading 1', 40, 0) + hs('Heading2', 'heading 2', 32, 1) + hs('Heading3', 'heading 3', 26, 2) + '<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:pPr><w:ind w:left="720" w:hanging="360"/></w:pPr></w:style></w:styles>'
  const z = new JSZip()
  z.file('[Content_Types].xml', H + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>')
  z.file('_rels/.rels', H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
  z.file('word/_rels/document.xml.rels', H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>')
  z.file('word/styles.xml', styles)
  z.file('word/document.xml', H + '<w:document ' + NS + '><w:body>' + body + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>')
  return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', compression: 'DEFLATE' })
}

const fullHtml = (title, html) => '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + xe(title) + '</title><style>body{font-family:Arial,Helvetica,sans-serif;max-width:800px;margin:40px auto;padding:0 16px;line-height:1.55;color:#000}table{border-collapse:collapse;width:100%}td{border:1px solid #bbb;padding:6px}.cmt{background:#fff3b0}</style></head><body>' + html + '</body></html>'
const wordHtml = (title, html) => '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>' + xe(title) + '</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]--><style>body{font-family:Calibri,Arial,sans-serif}table{border-collapse:collapse}td{border:1px solid #999;padding:4px}</style></head><body>' + html + '</body></html>'
const cd = s => '<![CDATA[' + s.replace(/]]>/g, ']]]]><![CDATA[>') + ']]>'
const toXml = (title, html) => '<?xml version="1.0" encoding="UTF-8"?>\n<document>\n  <title>' + xe(title) + '</title>\n  <created>' + new Date().toISOString() + '</created>\n  <paragraphs>\n' + toText(html).split('\n').map(l => '    <p>' + xe(l) + '</p>').join('\n') + '\n  </paragraphs>\n  <html>' + cd(cl(html)) + '</html>\n</document>\n'
const toCsv = html => toText(html).split('\n').map(l => '"' + l.replace(/"/g, '""') + '"').join('\r\n') + '\r\n'

async function ots(title, html) {
  const mime = 'application/vnd.oasis.opendocument.spreadsheet-template'
  const H = '<?xml version="1.0" encoding="UTF-8"?>'
  const rows = toText(html).split('\n')
  const z = new JSZip()
  z.file('mimetype', mime, { compression: 'STORE' })
  z.file('META-INF/manifest.xml', H + '<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2"><manifest:file-entry manifest:full-path="/" manifest:version="1.2" manifest:media-type="' + mime + '"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/></manifest:manifest>')
  z.file('content.xml', H + '<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.2"><office:body><office:spreadsheet><table:table table:name="Notex"><table:table-column/>' + rows.map(r => r ? '<table:table-row><table:table-cell office:value-type="string"><text:p>' + xe(r) + '</text:p></table:table-cell></table:table-row>' : '<table:table-row><table:table-cell/></table:table-row>').join('') + '</table:table></office:spreadsheet></office:body></office:document-content>')
  return z.generateAsync({ type: 'blob', mimeType: mime, compression: 'DEFLATE' })
}

async function zipAll(title, html) {
  const z = new JSZip(), n = safeName(title)
  for (const f of FORMATS) if (f.ext !== 'zip') z.file(n + '.' + f.ext, await buildFile(f.ext, title, html))
  return z.generateAsync({ type: 'blob', compression: 'DEFLATE' })
}

export async function buildFile(ext, title, html) {
  switch (ext) {
    case 'pdf': return pdf(title, html)
    case 'docx': return docx(title, html)
    case 'doc': return T(wordHtml(title, html), 'application/msword')
    case 'wps': return T(wordHtml(title, html), 'application/octet-stream')
    case 'txt': return T(toText(html), 'text/plain')
    case 'md': case 'markdown': return T(toMd(html), 'text/markdown')
    case 'xml': return T(toXml(title, html), 'application/xml')
    case 'html': return T(fullHtml(title, html), 'text/html')
    case 'ots': return ots(title, html)
    case 'csv': return T('\ufeff' + toCsv(html), 'text/csv')
    case 'zip': return zipAll(title, html)
    default: throw new Error('Unknown format ' + ext)
  }
}
