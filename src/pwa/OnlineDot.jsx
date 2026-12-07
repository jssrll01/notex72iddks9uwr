import React from 'react'
import useOnline from '../hooks/useOnline.js'
import { CloudIcon, CloudOffIcon } from './icons.jsx'

export default function OnlineDot({ inline = false }) {
  const on = useOnline()
  const pos = inline
    ? {}
    : {
        position: 'fixed',
        top: 'calc(env(safe-area-inset-top, 0px) + 6px)',
        right: 8,
        zIndex: 9998,
        pointerEvents: 'none',
      }
  return (
    <span
      role="img"
      aria-label={on ? 'Online' : 'Offline'}
      title={on ? 'Online' : 'Offline - saved on this device'}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: inline ? 'relative' : 'fixed',
        width: 20,
        height: 20,
        color: on ? '#757575' : '#212121',
        opacity: 0.85,
        transition: 'color 200ms ease',
        ...pos,
      }}
    >
      {on ? <CloudIcon size={16} /> : <CloudOffIcon size={16} />}
      <span
        style={{
          position: 'absolute',
          right: 0,
          bottom: 1,
          width: 7,
          height: 7,
          borderRadius: '50%',
          background: on ? '#212121' : '#FFFFFF',
          border: '1.5px solid #212121',
          boxSizing: 'border-box',
          transition: 'background 200ms ease',
        }}
      />
    </span>
  )
}
