import './Parallax.css'

export function Parallax({ children, speed = 1, className = '' }) {
  return (
    <div
      className={`ink-parallax ${className}`.trim()}
      style={{ '--parallax-shift': `${Math.round(speed * 26)}px` }}
    >
      {children}
    </div>
  )
}
