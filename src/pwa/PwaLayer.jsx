import React from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useStore, set } from './store.js'
import { applyUpdate } from './pwa.js'
import OnlineDot from './OnlineDot.jsx'
import { CloudOffIcon, CheckIcon, RefreshIcon, ShareIcon, PlusBoxIcon } from './icons.jsx'

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'

function Step({ n, icon, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 0' }}>
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: '50%',
          background: '#212121',
          color: '#fff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 13,
          fontWeight: 600,
          flex: '0 0 auto',
        }}
      >
        {n}
      </div>
      <div style={{ flex: 1, fontSize: 15, color: '#212121' }}>{children}</div>
      {icon ? <div style={{ color: '#212121', display: 'flex' }}>{icon}</div> : null}
    </div>
  )
}

export default function PwaLayer() {
  const s = useStore()
  const rm = useReducedMotion()
  const tr = rm ? { duration: 0.01 } : { duration: 0.25, ease: [0.2, 0, 0, 1] }
  const slideTop = rm ? { opacity: 0 } : { y: '-100%', opacity: 0 }
  const rise = rm ? { opacity: 0 } : { opacity: 0, y: 16 }
  const offline = s.banner === 'offline'
  const iconSrc = (import.meta.env.BASE_URL || './') + 'icons/icon-192.png'

  return (
    <>
      <OnlineDot />

      <AnimatePresence>
        {s.banner && (
          <motion.div
            key={s.banner}
            role="status"
            aria-live="polite"
            initial={slideTop}
            animate={{ y: 0, opacity: 1 }}
            exit={slideTop}
            transition={tr}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 10001,
              paddingTop: 'env(safe-area-inset-top, 0px)',
              background: offline ? '#212121' : '#FAFAFA',
              color: offline ? '#FFFFFF' : '#212121',
              borderBottom: offline ? 'none' : '1px solid #E0E0E0',
              fontFamily: FONT,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '9px 12px',
                fontSize: 13,
                fontWeight: 500,
              }}
            >
              {offline ? <CloudOffIcon size={18} /> : <CheckIcon size={18} />}
              <span>{offline ? "You're offline - changes are saved on this device" : 'Back online'}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
          zIndex: 10002,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          pointerEvents: 'none',
          fontFamily: FONT,
        }}
      >
        <AnimatePresence>
          {s.updateReady && (
            <motion.div
              key="update-pill"
              initial={rise}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={tr}
              style={{
                pointerEvents: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                background: '#212121',
                color: '#FFFFFF',
                borderRadius: 999,
                padding: '6px 6px 6px 16px',
                fontSize: 14,
                boxShadow: '0 4px 16px rgba(0,0,0,0.28)',
              }}
            >
              <span>Update available</span>
              <button
                type="button"
                onClick={applyUpdate}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  minHeight: 34,
                  padding: '0 14px',
                  borderRadius: 999,
                  border: 0,
                  background: '#FFFFFF',
                  color: '#212121',
                  font: 'inherit',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <RefreshIcon size={16} />
                Reload
              </button>
            </motion.div>
          )}
          {s.toasts.map((t) => (
            <motion.div
              key={t.id}
              role="status"
              initial={rise}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={tr}
              style={{
                background: '#212121',
                color: '#FFFFFF',
                borderRadius: 8,
                padding: '10px 16px',
                fontSize: 14,
                maxWidth: 'min(92vw, 420px)',
                boxShadow: '0 4px 16px rgba(0,0,0,0.28)',
              }}
            >
              {t.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {s.iosSheet && (
          <motion.div
            key="ios-backdrop"
            onClick={() => set({ iosSheet: false })}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={tr}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 10003 }}
          />
        )}
        {s.iosSheet && (
          <motion.div
            key="ios-sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Install Notex"
            initial={rm ? { opacity: 0 } : { y: '100%' }}
            animate={{ y: 0, opacity: 1 }}
            exit={rm ? { opacity: 0 } : { y: '100%' }}
            transition={rm ? { duration: 0.01 } : { duration: 0.3, ease: [0.2, 0, 0, 1] }}
            style={{
              position: 'fixed',
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 10004,
              background: '#FFFFFF',
              color: '#212121',
              borderRadius: '20px 20px 0 0',
              padding: '12px 20px calc(20px + env(safe-area-inset-bottom, 0px))',
              fontFamily: FONT,
              boxShadow: '0 -8px 32px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ width: 36, height: 4, borderRadius: 2, background: '#E0E0E0', margin: '0 auto 14px' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 6 }}>
              <img src={iconSrc} alt="" width={48} height={48} style={{ borderRadius: 11 }} />
              <div>
                <div style={{ fontSize: 17, fontWeight: 600 }}>Install Notex</div>
                <div style={{ fontSize: 13, opacity: 0.65 }}>Full-screen and works offline</div>
              </div>
            </div>
            <Step n="1" icon={<ShareIcon size={22} />}>
              Tap the Share button in Safari
            </Step>
            <Step n="2" icon={<PlusBoxIcon size={22} />}>
              Choose Add to Home Screen
            </Step>
            <Step n="3">Tap Add</Step>
            <button
              type="button"
              onClick={() => set({ iosSheet: false })}
              style={{
                width: '100%',
                minHeight: 46,
                marginTop: 10,
                borderRadius: 12,
                border: 0,
                background: '#212121',
                color: '#FFFFFF',
                font: 'inherit',
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Got it
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
