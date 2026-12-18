import { useEffect, useRef } from 'react'
import './ScrollProgress.css'

export function ScrollProgress() {
  const ribbonRef = useRef(null)

  useEffect(() => {
    const onScroll = () => {
      if (!ribbonRef.current) return
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      ribbonRef.current.style.setProperty('--scroll-p', ratio.toFixed(4))
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="ink-ribbon" aria-hidden="true">
      <div ref={ribbonRef} className="ink-ribbon__fill" />
    </div>
  )
}
