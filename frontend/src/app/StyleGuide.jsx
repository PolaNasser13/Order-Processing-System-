import { GuideTokens } from './styleguide/GuideTokens'
import { GuideInputs } from './styleguide/GuideInputs'
import { GuideFeedback } from './styleguide/GuideFeedback'
import { GuideMotionBooks } from './styleguide/GuideMotionBooks'
import './StyleGuide.css'

export function StyleGuide({ onAddToCart }) {
  return (
    <div className="sg-page">
      <header className="sg-hero" data-theme="night">
        <span className="font-mono-meta sg-hero__kicker">INKWELL DESIGN SPECIMEN / ROUTE /DESIGN</span>
        <h1 className="sg-hero__title">Shared Component Archive</h1>
      </header>
      <GuideTokens />
      <GuideInputs />
      <GuideFeedback />
      <GuideMotionBooks onAddToCart={onAddToCart} />
    </div>
  )
}
