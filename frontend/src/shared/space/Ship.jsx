const MODULES = Array.from({ length: 12 }, (_, i) => i * 30)

export function Ship() {
  return (
    <div className="space__ship-track" aria-hidden="true">
      <svg viewBox="0 0 120 76" width="116" height="74" className="space__ship-svg" fill="none">
        <line x1="16" y1="38" x2="104" y2="38" stroke="#9BB0D9" strokeWidth="1.8" />
        <rect x="86" y="21" width="18" height="10" rx="1" stroke="#6E8BC7" strokeWidth="1" fill="rgba(78, 118, 198, 0.3)" />
        <rect x="86" y="45" width="18" height="10" rx="1" stroke="#6E8BC7" strokeWidth="1" fill="rgba(78, 118, 198, 0.3)" />
        <g transform="translate(60 38) scale(0.54 1)">
          <g className="space__ship-ring">
            <circle cx="0" cy="0" r="26" stroke="#C5D2EC" strokeWidth="2.2" strokeOpacity="0.85" />
            {MODULES.map((angle) => {
              const rad = (angle * Math.PI) / 180
              const cx = Math.sin(rad) * 26
              const cy = -Math.cos(rad) * 26
              return <rect key={angle} x={cx - 4} y={cy - 2.4} width="8" height="4.8" rx="1.2" fill="#DCE4F6" fillOpacity="0.92" />
            })}
          </g>
        </g>
        <rect x="52" y="34" width="16" height="8" rx="4" fill="#B6C6E4" />
        <polygon points="12,38 22,33 22,43" fill="#D2DCF0" />
        <circle cx="14" cy="38" r="1.5" fill="#5CD6E6" className="space__blink" />
        <circle cx="104" cy="38" r="1.4" fill="#F0B45A" className="space__blink space__blink--alt" />
      </svg>
    </div>
  )
}
