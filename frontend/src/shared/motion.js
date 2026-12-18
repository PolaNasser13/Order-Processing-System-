const KEY = 'motion'

function prefersReduced() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

export function getMotion() {
  if (typeof document === 'undefined') return 'on'
  return document.documentElement.dataset.motion === 'off' ? 'off' : 'on'
}

export function initMotion() {
  if (typeof document === 'undefined') return 'on'
  const saved = window.localStorage.getItem(KEY)
  const value = saved === 'on' || saved === 'off' ? saved : (prefersReduced() ? 'off' : 'on')
  document.documentElement.dataset.motion = value
  return value
}

export function setMotion(value) {
  const next = value === 'off' ? 'off' : 'on'
  window.localStorage.setItem(KEY, next)
  document.documentElement.dataset.motion = next
  window.dispatchEvent(new CustomEvent('motion-change', { detail: { motion: next } }))
  return next
}
