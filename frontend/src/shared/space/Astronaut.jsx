export function Astronaut() {
  return (
    <div className="space__astro-track" aria-hidden="true">
      <div className="space__astro-bob">
        <svg viewBox="0 0 80 64" width="60" height="48" className="space__astro-tumble" fill="none">
          <defs>
            <linearGradient id="obsVisor" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#99F0FF" />
              <stop offset="55%" stopColor="#3B6BE8" />
              <stop offset="100%" stopColor="#141E40" />
            </linearGradient>
          </defs>
          <path d="M26 30 C16 26, 12 42, 4 38" stroke="#9BB0D9" strokeWidth="1" strokeDasharray="3 2" opacity="0.7" />
          <rect x="27" y="23" width="9" height="16" rx="3" fill="#B8C4DE" stroke="#7E90B5" strokeWidth="1" />
          <rect x="33" y="22" width="15" height="18" rx="6" fill="#E3E8F4" />
          <circle cx="41" cy="14" r="9.5" fill="#E9EEF8" />
          <ellipse cx="44" cy="14" rx="6" ry="5" fill="url(#obsVisor)" />
          <path d="M41 11.5a3 2 0 0 1 3 0" stroke="#E8F9FF" strokeWidth="1" strokeLinecap="round" opacity="0.85" />
          <rect x="46" y="24" width="14" height="5" rx="2.5" transform="rotate(-18 46 24)" fill="#DCE3F2" />
          <rect x="25" y="25" width="12" height="5" rx="2.5" transform="rotate(24 25 25)" fill="#CFD8EC" />
          <rect x="34" y="38" width="6" height="14" rx="3" transform="rotate(14 34 38)" fill="#DCE3F2" />
          <rect x="43" y="38" width="6" height="13" rx="3" transform="rotate(-16 43 38)" fill="#CFD8EC" />
        </svg>
      </div>
    </div>
  )
}
