import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import galaxyUrl from '../../assets/galaxy/milky-way.webp'
import { createFallbackGalaxy } from './galaxyFallback'

function canUseWebGL() {
  try {
    const probe = document.createElement('canvas')
    return Boolean(probe.getContext('webgl2') || probe.getContext('webgl'))
  } catch {
    return false
  }
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Galaxy image failed to load'))
    img.src = src
  })
}

export function Galaxy({ layout, drawRef }) {
  const canvasRef = useRef(null)
  const sizeRef = useRef({
    w: layout.baseW,
    h: layout.baseH,
    mobile: layout.mobile,
    isCorner: Boolean(layout.isCorner),
  })
  const [ready, setReady] = useState(false)

  useLayoutEffect(() => {
    sizeRef.current = {
      w: layout.baseW,
      h: layout.baseH,
      mobile: layout.mobile,
      isCorner: Boolean(layout.isCorner),
    }
  }, [layout.baseW, layout.baseH, layout.mobile, layout.isCorner])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    let disposed = false
    let engine = null
    let lastElapsed = 0

    const startFallback = () => {
      if (disposed || engine) return
      const fb = createFallbackGalaxy(canvas)
      if (!fb) return
      engine = fb
      drawRef.current = (elapsed, opts) => {
        lastElapsed = elapsed
        fb.draw(elapsed, sizeRef.current, opts)
      }
      drawRef.current(lastElapsed, { isCorner: sizeRef.current.isCorner, animate: false })
      setReady(true)
    }

    if (!canUseWebGL()) {
      startFallback()
      return () => {
        disposed = true
        drawRef.current = null
        engine?.dispose()
      }
    }

    Promise.all([import('./galaxyWebGL'), loadImage(galaxyUrl)])
      .then(([{ createWebGLGalaxy }, image]) => {
        if (disposed) return
        try {
          const gl = createWebGLGalaxy(canvas, image, sizeRef.current)
          engine = gl
          drawRef.current = (elapsed, opts) => {
            lastElapsed = elapsed
            gl.draw(elapsed, sizeRef.current, opts)
          }
          drawRef.current(lastElapsed, { isCorner: sizeRef.current.isCorner, animate: false })
          setReady(true)
        } catch {
          startFallback()
        }
      })
      .catch(() => {
        startFallback()
      })

    return () => {
      disposed = true
      drawRef.current = null
      engine?.dispose()
    }
  }, [drawRef])

  return (
    <div
      className="space-galaxy"
      style={{
        width: `${layout.baseW}px`,
        height: `${layout.baseH}px`,
        opacity: layout.opacity,
        transform: `translate3d(${layout.tx}px, ${layout.ty}px, 0) scale(${layout.scale})`,
      }}
    >
      <canvas ref={canvasRef} className={`space-galaxy__canvas ${ready ? 'is-ready' : ''}`} />
    </div>
  )
}
