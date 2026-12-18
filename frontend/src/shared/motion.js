import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { Flip } from 'gsap/Flip'
import { useGSAP } from '@gsap/react'

let registered = false

export function ensureGsap() {
  if (registered || typeof window === 'undefined') return
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip, useGSAP)
  registered = true
}

ensureGsap()

export const DURATION = {
  instant: 0.14,
  fast: 0.24,
  med: 0.48,
  slow: 0.85,
  curtain: 0.55,
}

export const EASE = {
  out: 'power3.out',
  inOut: 'power2.inOut',
  snap: 'back.out(1.6)',
  expo: 'expo.out',
}

export const SPRING = {
  stiff: 0.28,
  gentle: 0.55,
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function withMotionMedia(setup, fallback) {
  const mm = gsap.matchMedia()
  mm.add('(prefers-reduced-motion: no-preference)', setup)
  if (fallback) {
    mm.add('(prefers-reduced-motion: reduce)', fallback)
  }
  return () => mm.revert()
}

export function triggerFlyToCart(sourceEl, color = 'var(--vermilion)') {
  if (typeof window === 'undefined') return
  const rect = sourceEl?.getBoundingClientRect?.()
  window.dispatchEvent(new CustomEvent('inkwell:fly-to-cart', { detail: { rect, color } }))
}

export { gsap, ScrollTrigger, SplitText, Flip, useGSAP }
