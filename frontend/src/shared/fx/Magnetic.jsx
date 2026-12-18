import { useMagnetic } from '../hooks/useMagnetic'
import './Magnetic.css'

export function Magnetic({ children, strength = 0.28, className = '' }) {
  const ref = useMagnetic(strength)

  return (
    <span ref={ref} className={`ink-magnetic ${className}`.trim()}>
      {children}
    </span>
  )
}
