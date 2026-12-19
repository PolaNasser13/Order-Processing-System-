import { Navigate } from 'react-router-dom'
import { useSession } from './Session'

export function RequireRole({ roles, children }) {
  const { user, ready } = useSession()

  if (!ready) {
    return null
  }

  if (!user) {
    return <Navigate to="/auth" replace />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/books" replace />
  }

  return children
}
