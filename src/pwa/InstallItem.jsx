import React from 'react'
import { useStore, canInstall } from './store.js'
import { installApp } from './pwa.js'
import { DownloadIcon } from './icons.jsx'

export default function InstallItem({ className, style, onDone }) {
  const s = useStore()
  if (!canInstall(s)) return null
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        await installApp()
        if (onDone) onDone()
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        width: '100%',
        minHeight: 48,
        padding: '0 16px',
        background: 'transparent',
        border: 0,
        color: 'inherit',
        font: 'inherit',
        textAlign: 'left',
        cursor: 'pointer',
        WebkitTapHighlightColor: 'transparent',
        ...style,
      }}
    >
      <DownloadIcon size={22} />
      <span>Install Notex</span>
    </button>
  )
}
