import { useLocation } from 'react-router-dom'
import { Galaxy } from './Galaxy'
import { Starfield } from './Starfield'
import './Space.css'

export function Space() {
  const { pathname } = useLocation()
  const mode = pathname === '/auth' ? 'auth' : 'app'

  return (
    <div className="space" aria-hidden="true">
      <Starfield />
      <Galaxy mode={mode} />
    </div>
  )
}
