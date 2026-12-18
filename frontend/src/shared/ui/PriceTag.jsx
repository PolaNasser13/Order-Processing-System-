import { useCountUp } from '../hooks/useCountUp'
import { useInView } from '../hooks/useInView'
import './PriceTag.css'

export function PriceTag({
  amount,
  compareAt = null,
  currency = '$',
  size = 'md',
  animate = true,
  className = '',
}) {
  const [ref, inView] = useInView({ once: true })
  const numeric = Number(amount) || 0
  const counted = useCountUp(numeric, animate ? inView : false, 650)
  const display = animate ? counted : numeric

  return (
    <span ref={ref} className={`ink-price ink-price--${size} font-mono-meta ${className}`.trim()}>
      <span className="ink-price__now">
        {currency}{display.toFixed(2)}
      </span>
      {compareAt && Number(compareAt) > numeric && (
        <span className="ink-price__old">
          {currency}{Number(compareAt).toFixed(2)}
        </span>
      )}
    </span>
  )
}
