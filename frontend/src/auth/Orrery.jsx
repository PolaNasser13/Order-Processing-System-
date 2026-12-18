import './Orrery.css'

const BODIES = [
  { label: 'Science', cx: 260, cy: 76, color: 'var(--cyan)' },
  { label: 'Art', cx: 416, cy: 204, color: 'var(--magenta)' },
  { label: 'Religion', cx: 360, cy: 400, color: 'var(--amber)' },
  { label: 'History', cx: 146, cy: 382, color: 'var(--violet)' },
  { label: 'Geography', cx: 102, cy: 196, color: 'var(--blue)' },
]

export function Orrery() {
  return (
    <div className="obs-orrery" aria-hidden="true">
      <div className="obs-orrery__frame">
        <svg viewBox="0 0 520 520" className="obs-orrery__svg" fill="none">
          <circle cx="260" cy="260" r="184" stroke="var(--line)" strokeWidth="1" />
          <circle cx="260" cy="260" r="136" stroke="var(--line-strong)" strokeWidth="1" strokeDasharray="4 6" />
          <circle cx="260" cy="260" r="82" stroke="var(--line)" strokeWidth="1" />

          <g className="obs-orrery__spin">
            <circle cx="396" cy="260" r="28" stroke="var(--line-strong)" strokeWidth="1" />
            <circle cx="424" cy="260" r="3.5" fill="var(--cyan)" />
            <circle cx="260" cy="76" r="3" fill="var(--blue)" />
          </g>

          <circle cx="260" cy="260" r="10" fill="var(--text-1)" fillOpacity="0.85" />
          <circle cx="260" cy="260" r="18" stroke="var(--cyan)" strokeOpacity="0.4" strokeWidth="1" />

          {BODIES.map((b) => (
            <g key={b.label}>
              <circle cx={b.cx} cy={b.cy} r="5" fill={b.color} />
              <text x={b.cx + 10} y={b.cy + 4} className="obs-orrery__label">
                {b.label}
              </text>
            </g>
          ))}
        </svg>

        <span className="obs-orrery__eq obs-orrery__eq--1 font-display">a² + b² = c²</span>
        <span className="obs-orrery__eq obs-orrery__eq--2 font-display">F = G m₁m₂ / r²</span>
        <span className="obs-orrery__eq obs-orrery__eq--3 font-display">C = 2πr</span>
        <span className="obs-orrery__eq obs-orrery__eq--4 font-display">E = mc²</span>
      </div>
    </div>
  )
}
