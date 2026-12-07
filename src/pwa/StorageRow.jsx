import React, { useEffect, useState } from 'react'
import useOnline from '../hooks/useOnline.js'
import { toast } from './store.js'

const fmt = (b) => {
  if (b == null) return '-'
  const u = ['B', 'KB', 'MB', 'GB', 'TB']
  let i = 0
  let n = b
  while (n >= 1024 && i < u.length - 1) {
    n /= 1024
    i++
  }
  return (i ? n.toFixed(1) : String(Math.round(n))) + ' ' + u[i]
}

export default function StorageRow({ style }) {
  const [est, setEst] = useState(null)
  const [busy, setBusy] = useState(false)
  const online = useOnline()

  useEffect(() => {
    let alive = true
    try {
      if (navigator.storage && navigator.storage.estimate) {
        navigator.storage
          .estimate()
          .then((e) => alive && setEst(e))
          .catch(() => {})
      }
    } catch (e) {}
    return () => {
      alive = false
    }
  }, [])

  const clear = async () => {
    if (!online) {
      toast('Go online first, then clear the cache')
      return
    }
    setBusy(true)
    try {
      if (window.caches) {
        const keys = await caches.keys()
        await Promise.all(keys.map((k) => caches.delete(k)))
      }
      if (navigator.serviceWorker) {
        const regs = await navigator.serviceWorker.getRegistrations()
        await Promise.all(regs.map((r) => r.unregister()))
      }
    } catch (e) {}
    window.location.reload()
  }

  const pct = est && est.quota ? Math.max(0.01, (est.usage / est.quota) * 100) : null

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        minHeight: 56,
        padding: '8px 16px',
        ...style,
      }}
    >
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 15 }}>Storage</div>
        <div style={{ fontSize: 12, opacity: 0.65 }}>
          {est ? 'Used ' + fmt(est.usage) + ' of ' + fmt(est.quota) + (pct != null ? ' (' + pct.toFixed(2) + '%)' : '') : 'Estimating...'}
        </div>
        <div style={{ fontSize: 11, opacity: 0.5 }}>Clearing the cache keeps your notes</div>
      </div>
      <button
        type="button"
        onClick={clear}
        disabled={busy}
        style={{
          flex: '0 0 auto',
          minHeight: 36,
          padding: '0 14px',
          borderRadius: 999,
          border: '1px solid currentColor',
          background: 'transparent',
          color: 'inherit',
          font: 'inherit',
          fontSize: 13,
          cursor: busy ? 'default' : 'pointer',
          opacity: busy ? 0.5 : 1,
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        {busy ? 'Clearing...' : 'Clear cache'}
      </button>
    </div>
  )
}
