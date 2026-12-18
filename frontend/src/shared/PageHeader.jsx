import './PageHeader.css'

const MOTIFS = {
  orbit: (
    <>
      <ellipse cx="28" cy="24" rx="22" ry="9" transform="rotate(-18 28 24)" />
      <circle cx="28" cy="24" r="4" />
      <circle cx="44" cy="18" r="2" />
    </>
  ),
  pythagoras: (
    <>
      <polygon points="14,34 38,34 14,14" />
      <rect x="6" y="14" width="8" height="20" />
      <rect x="14" y="34" width="24" height="8" />
    </>
  ),
  eratosthenes: (
    <>
      <circle cx="28" cy="24" r="16" />
      <path d="M12 24h32M28 8v32" />
      <path d="M28 8l14 10" />
    </>
  ),
  prism: (
    <>
      <polygon points="28,8 44,38 12,38" />
      <path d="M4 26l14-4M38 22l14-4M38 26l14 2" />
    </>
  ),
  galileo: (
    <>
      <circle cx="28" cy="24" r="7" />
      <path d="M6 24h14M36 24h14" />
      <circle cx="10" cy="24" r="1.5" />
      <circle cx="16" cy="24" r="1.5" />
      <circle cx="41" cy="24" r="1.5" />
      <circle cx="47" cy="24" r="1.5" />
    </>
  ),
  projectile: (
    <>
      <path d="M6 38Q28 6 50 38" />
      <path d="M6 38h44" />
      <circle cx="28" cy="22" r="2.5" />
    </>
  ),
  brackets: (
    <>
      <path d="M18 12l-10 12 10 12M38 12l10 12-10 12" />
      <path d="M28 14v20" />
    </>
  ),
  scroll: (
    <>
      <rect x="12" y="10" width="32" height="28" rx="3" />
      <path d="M18 18h20M18 24h20M18 30h12" />
    </>
  ),
}

export function PageHeader({ title, subtitle = '', action = null, motif = '' }) {
  return (
    <header className="obs-pagehead">
      <div className="obs-pagehead__left">
        {motif && MOTIFS[motif] && (
          <svg className="obs-pagehead__motif" viewBox="0 0 56 48" fill="none" aria-hidden="true">
            {MOTIFS[motif]}
          </svg>
        )}
        <div>
          <h1 className="obs-pagehead__title font-display">{title}</h1>
          {subtitle && <p className="obs-pagehead__sub">{subtitle}</p>}
        </div>
      </div>
      {action && <div className="obs-pagehead__action">{action}</div>}
    </header>
  )
}
