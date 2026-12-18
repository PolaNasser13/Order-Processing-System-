import './Grain.css'

export function Grain({ opacity = 0.05 }) {
  return (
    <div
      className="ink-grain"
      aria-hidden="true"
      style={{ '--grain-opacity': opacity }}
    />
  )
}
