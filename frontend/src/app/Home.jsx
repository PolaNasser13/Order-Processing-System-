import { HeroSection } from './home/HeroSection'
import { VelocityMarquees } from './home/VelocityMarquees'
import { CategoryShelves } from './home/CategoryShelves'
import { FeaturedFan } from './home/FeaturedFan'
import { PromiseBento } from './home/PromiseBento'
import { HowItWorks } from './home/HowItWorks'
import { CatalogPreview } from './home/CatalogPreview'
import './Home.css'

export function Home({ onAddToCart }) {
  return (
    <div className="ink-home">
      <HeroSection />
      <VelocityMarquees />
      <CategoryShelves onAddToCart={onAddToCart} />
      <FeaturedFan onAddToCart={onAddToCart} />
      <PromiseBento />
      <HowItWorks />
      <CatalogPreview onAddToCart={onAddToCart} />
    </div>
  )
}
