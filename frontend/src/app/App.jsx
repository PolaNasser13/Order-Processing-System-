import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import authRoutes from '../auth/routes.jsx'
import catalogRoutes from '../catalog/routes.jsx'
import shoppingRoutes from '../shopping/routes.jsx'
import adminRoutes from '../admin/routes.jsx'
import { MotionToggle } from '../shared/MotionToggle'
import { SessionProvider, useSession } from '../shared/Session'
import { SkyBackground } from '../shared/SkyBackground'
import { ToastProvider } from '../shared/Toast'
import { Shell } from './Shell'
import { NotFound } from './NotFound'

const MODULE_ROUTES = [
  ...authRoutes,
  ...catalogRoutes,
  ...shoppingRoutes,
  ...adminRoutes,
]

function HomeRedirect() {
  const { user } = useSession()
  return <Navigate to={user ? '/books' : '/auth'} replace />
}

function AppRoutes() {
  const { pathname } = useLocation()
  const isAuth = pathname.startsWith('/auth')

  return (
    <>
      <SkyBackground intensity={isAuth ? 'full' : 'calm'} />
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        {MODULE_ROUTES.filter((r) => r.public).map((r) => (
          <Route key={r.path} path={r.path} element={r.element} />
        ))}
        {MODULE_ROUTES.filter((r) => !r.public).map((r) => (
          <Route key={r.path} path={r.path} element={<Shell>{r.element}</Shell>} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
      <MotionToggle />
    </>
  )
}

export default function App() {
  return (
    <SessionProvider>
      <ToastProvider>
        <AppRoutes />
      </ToastProvider>
    </SessionProvider>
  )
}
