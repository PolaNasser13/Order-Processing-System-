import { prefersReducedMotion } from './motion'

export function launchFlyToCart(sourceEl) {
  if (!sourceEl || typeof document === 'undefined' || prefersReducedMotion()) return
  const target = document.querySelector('[data-cart-target="true"]')
  if (!target) return

  const src = sourceEl.getBoundingClientRect()
  const dst = target.getBoundingClientRect()
  const clone = sourceEl.cloneNode(true)
  clone.style.position = 'fixed'
  clone.style.left = `${src.left}px`
  clone.style.top = `${src.top}px`
  clone.style.width = `${src.width}px`
  clone.style.height = `${src.height}px`
  clone.style.margin = '0'
  clone.style.zIndex = '90'
  clone.style.pointerEvents = 'none'
  clone.style.transformOrigin = 'center center'
  clone.style.borderRadius = '6px'
  document.body.appendChild(clone)

  const dx = dst.left + dst.width / 2 - (src.left + src.width / 2)
  const dy = dst.top + dst.height / 2 - (src.top + src.height / 2)
  const peakY = Math.min(0, dy) - 85

  const anim = clone.animate(
    [
      { transform: 'translate3d(0px, 0px, 0) scale(1)', opacity: 0.96 },
      { transform: `translate3d(${dx * 0.45}px, ${peakY}px, 0) scale(0.55)`, opacity: 0.9 },
      { transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.18)`, opacity: 0.1 },
    ],
    { duration: 600, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'forwards' },
  )

  anim.onfinish = () => clone.remove()
  anim.oncancel = () => clone.remove()
}
