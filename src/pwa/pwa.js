import { registerSW } from 'virtual:pwa-register'
import { set, get, toast } from './store.js'

let updateSW = null
let hideTimer = null

const isStandalone = () =>
  (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
  window.navigator.standalone === true

const isIOS = () =>
  /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

export const haptic = (ms = 12) => {
  try {
    if (navigator.vibrate) navigator.vibrate(ms)
  } catch (e) {}
}

export async function installApp() {
  const { installEvent, ios } = get()
  if (installEvent) {
    haptic()
    try {
      installEvent.prompt()
      const r = await installEvent.userChoice
      set({ installEvent: null })
      if (r && r.outcome === 'accepted') {
        haptic(20)
        toast('Installing Notex')
      }
    } catch (e) {
      toast('Install is not available right now')
    }
    return
  }
  if (ios) {
    haptic()
    set({ iosSheet: true })
  }
}

export function applyUpdate() {
  haptic()
  try {
    if (updateSW) updateSW(true)
  } catch (e) {}
  setTimeout(() => window.location.reload(), 500)
}

export function initPwa() {
  if (window.__notexPwa) return
  window.__notexPwa = true

  const on = navigator.onLine
  set({ online: on, banner: on ? null : 'offline', standalone: isStandalone(), ios: isIOS() })

  window.addEventListener('offline', () => {
    clearTimeout(hideTimer)
    set({ online: false, banner: 'offline' })
    toast("You're offline")
  })
  window.addEventListener('online', () => {
    clearTimeout(hideTimer)
    set({ online: true, banner: 'online' })
    toast('Back online')
    hideTimer = setTimeout(() => set({ banner: null }), 2000)
  })

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    set({ installEvent: e })
  })
  window.addEventListener('appinstalled', () => {
    set({ installed: true, installEvent: null, iosSheet: false })
    haptic(20)
    toast('Notex installed')
  })
  try {
    const mq = window.matchMedia('(display-mode: standalone)')
    const h = () => set({ standalone: isStandalone() })
    if (mq.addEventListener) mq.addEventListener('change', h)
    else if (mq.addListener) mq.addListener(h)
  } catch (e) {}

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    updateSW = registerSW({
      immediate: true,
      onNeedRefresh() {
        set({ updateReady: true })
      },
      onOfflineReady() {
        toast('Ready to work offline')
      },
      onRegisteredSW(url, reg) {
        if (!reg) return
        reg.addEventListener('updatefound', () => {
          const w = reg.installing
          if (!w) return
          w.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller) {
              set({ updateReady: true })
              toast('Update available')
            }
          })
        })
        setInterval(() => {
          if (navigator.onLine) reg.update().catch(() => {})
        }, 60 * 60 * 1000)
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible' && navigator.onLine) reg.update().catch(() => {})
        })
      },
    })
  }

  try {
    const action = new URLSearchParams(window.location.search).get('action')
    if (action) {
      window.dispatchEvent(new CustomEvent('notex:shortcut', { detail: { action } }))
      if (action === 'new') {
        setTimeout(() => {
          const b = document.querySelector('[aria-label*="new" i],[title*="new" i],[aria-label*="create" i]')
          if (b) b.click()
        }, 700)
      }
    }
  } catch (e) {}
}
