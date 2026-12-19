import { useCallback, useEffect, useRef, useState } from 'react'

export function useHintFlash(durationMs = 1800) {
  const [hints, setHints] = useState({})
  const timersRef = useRef({})

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      Object.values(timers).forEach((id) => window.clearTimeout(id))
    }
  }, [])

  const flash = useCallback((key, text) => {
    if (!text) return
    setHints((prev) => ({ ...prev, [key]: text }))
    window.clearTimeout(timersRef.current[key])
    timersRef.current[key] = window.setTimeout(() => {
      setHints((prev) => {
        if (!prev[key]) return prev
        const next = { ...prev }
        delete next[key]
        return next
      })
    }, durationMs)
  }, [durationMs])

  const sanitizeEvent = useCallback((key, event, sanitizer, formatter) => {
    const el = event.target
    const raw = el.value
    const caret = el.selectionStart
    const res = sanitizer(raw)
    const display = formatter ? formatter(res.value) : res.value
    if (res.dropped && res.hint) flash(key, res.hint)
    if ((res.dropped || formatter) && typeof caret === 'number' && el.setSelectionRange) {
      const prefix = sanitizer(raw.slice(0, caret)).value
      const nextCaret = (formatter ? formatter(prefix) : prefix).length
      queueMicrotask(() => {
        if (document.activeElement === el) el.setSelectionRange(nextCaret, nextCaret)
      })
    }
    return display
  }, [flash])

  return { hints, flash, sanitizeEvent }
}
