import { Badge } from '../../shared/ui/Badge'
import { SectionHeading } from '../../shared/ui/SectionHeading'
import { CATEGORY_WORLDS } from '../sampleBooks'

const SWATCHES = [
  { name: 'Midnight Ink', hex: '#0E0D12', fg: '#F2EBDD' },
  { name: 'Bone Paper', hex: '#F2EBDD', fg: '#0E0D12' },
  { name: 'Vermilion', hex: '#FF4B1F', fg: '#0E0D12' },
  { name: 'Acid Lime', hex: '#C6FF3D', fg: '#0E0D12' },
  { name: 'Cobalt', hex: '#2A4BFF', fg: '#FAF6ED' },
  { name: 'Gold', hex: '#FFC83D', fg: '#0E0D12' },
  { name: 'Rose', hex: '#FF8FB1', fg: '#0E0D12' },
]

export function GuideTokens() {
  return (
    <section className="sg-band" data-theme="day">
      <SectionHeading folio="SPECIMEN 01 / TOKENS & TYPOGRAPHY" title="Palette & Category Worlds" scribble />
      <div className="sg-swatches">
        {SWATCHES.map((s) => (
          <div key={s.name} className="sg-swatch brutal-frame" style={{ backgroundColor: s.hex, color: s.fg }}>
            <strong className="font-mono-meta">{s.hex}</strong>
            <span>{s.name}</span>
          </div>
        ))}
      </div>

      <div className="sg-worlds">
        {CATEGORY_WORLDS.map((w) => (
          <div key={w.id} data-category={w.slug} className="sg-world brutal-frame">
            <Badge tone="paper">{w.drawer}</Badge>
            <h3>{w.id}</h3>
            <p>{w.tagline}</p>
          </div>
        ))}
      </div>

      <div className="sg-type brutal-frame">
        <p className="sg-type__display">Bricolage Grotesque Display</p>
        <p className="sg-type__body">Space Grotesk Body — clean editorial readability for descriptions and controls.</p>
        <p className="sg-type__mono font-mono-meta">JetBrains Mono — ISBN 978-0-901-10421-1 • $34.00 • VOL. 04</p>
      </div>
    </section>
  )
}
