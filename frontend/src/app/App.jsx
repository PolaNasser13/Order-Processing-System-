import { Navigate, Route, Routes } from 'react-router-dom'
import authRoutes from '../auth/routes.jsx'
import catalogRoutes from '../catalog/routes.jsx'
import shoppingRoutes from '../shopping/routes.jsx'
import adminRoutes from '../admin/routes.jsx'
import { CoverDefs } from '../shared/coverMarks'
import { MotionToggle } from '../shared/MotionToggle'
import { SessionProvider, useSession } from '../shared/Session'
import { Space } from '../shared/space/Space'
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
  return (
    <>
      <CoverDefs />
      <Space />
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        {MODULE_ROUTES.filter((r) => r.public).map((r) => (
          <Route key={r.path} path={r.path} element={r.element} />
        ))}
        <Route element={<Shell />}>
          {MODULE_ROUTES.filter((r) => !r.public).map((r) => (
            <Route key={r.path} path={r.path} element={r.element} />
          ))}
        </Route>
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
