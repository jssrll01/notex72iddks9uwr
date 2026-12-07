import { useSyncExternalStore } from 'react'

let s = {
  online: typeof navigator === 'undefined' ? true : navigator.onLine,
  banner: null,
  toasts: [],
  installEvent: null,
  installed: false,
  standalone: false,
  ios: false,
  iosSheet: false,
  updateReady: false,
}
const subs = new Set()

export const get = () => s
export const set = (p) => {
  s = { ...s, ...p }
  subs.forEach((f) => f())
}
export const subscribe = (f) => {
  subs.add(f)
  return () => subs.delete(f)
}
export const useStore = () => useSyncExternalStore(subscribe, get, get)
export const canInstall = (x) => !x.installed && !x.standalone && (!!x.installEvent || x.ios)

let n = 0
export const toast = (message, ms = 2600) => {
  const id = ++n
  set({ toasts: [...s.toasts, { id, message }] })
  setTimeout(() => set({ toasts: s.toasts.filter((t) => t.id !== id) }), ms)
}
