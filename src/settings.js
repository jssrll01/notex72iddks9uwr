import * as FM from 'framer-motion'
import { useSyncExternalStore } from 'react'
const K = 'notex.settings.v1'
const D = { anim: true, haptics: true, toasts: true, spell: true, accent: '', fs: 'm', font: 'sans' }
let s = { ...D }
try { s = { ...D, ...JSON.parse(localStorage.getItem(K) || '{}') } } catch (e) {}
const subs = new Set()
export const getS = () => s
export function apply() {
  const r = document.documentElement
  r.dataset.anim = s.anim ? 'on' : 'off'
  r.dataset.fs = s.fs
  r.dataset.font = s.font
  if (s.accent) { r.dataset.accent = '1'; r.style.setProperty('--accent', s.accent) } else { delete r.dataset.accent; r.style.removeProperty('--accent') }
  try { if (FM.MotionGlobalConfig) FM.MotionGlobalConfig.skipAnimations = !s.anim } catch (e) {}
}
export function setS(p) {
  s = { ...s, ...p }
  try { localStorage.setItem(K, JSON.stringify(s)) } catch (e) {}
  apply()
  subs.forEach(f => f())
}
export const useSettings = () => useSyncExternalStore(f => { subs.add(f); return () => subs.delete(f) }, getS, getS)
apply()
