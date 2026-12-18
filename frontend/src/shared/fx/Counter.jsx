import { useInView } from '../hooks/useInView'
import { useCountUp } from '../hooks/useCountUp'
import './Counter.css'

export function Counter({
  to,
  decimals = 0,
  prefix = '',
  suffix = '',
  duration = 1100,
  className = '',
}) {
  const [ref, inView] = useInView({ once: true })
  const val = useCountUp(to, inView, duration)
  const formatted = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString()

  return (
    <span ref={ref} className={`ink-counter font-mono-meta ${className}`.trim()}>
      {prefix}{formatted}{suffix}
    </span>
  )
}
