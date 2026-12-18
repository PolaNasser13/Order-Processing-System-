import { useTilt } from '../hooks/useTilt'
import './Tilt.css'

export function Tilt({ children, maxDeg = 10, className = '' }) {
  const ref = useTilt(maxDeg)

  return (
    <div ref={ref} className={`ink-tilt ${className}`.trim()}>
      {children}
    </div>
  )
}
