import { Marquee } from '../../shared/fx/Marquee'
import './VelocityMarquees.css'

const TOP_LINE = [
  'SCIENCE / ACID LIME',
  'ART / VERMILION RISO',
  'RELIGION / FOREST GOLD',
  'HISTORY / OXBLOOD FOLIO',
  'GEOGRAPHY / TEAL ATLAS',
]

const BOTTOM_LINE = [
  'PREPARED PDO ARCHIVE',
  '24-HOUR DISPATCH',
  'ZERO STOCK GUESSWORK',
  'OPEN STACKS',
  'INKWELL PRESSROOM',
]

export function VelocityMarquees() {
  return (
    <section className="ink-tickers" data-theme="day" aria-label="Archive highlights">
      <Marquee items={TOP_LINE} speed={24} className="ink-tickers__top" />
      <Marquee items={BOTTOM_LINE} reverse speed={20} className="ink-tickers__bot" />
    </section>
  )
}
