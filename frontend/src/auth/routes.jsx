import { RequireRole } from '../shared/RequireRole'
import { AdminRequests } from './AdminRequests'
import { AuthPage } from './AuthPage'
import { Profile } from './Profile'

const routes = [
  { path: '/auth', public: true, element: <AuthPage /> },
  {
    path: '/profile',
    element: (
      <RequireRole roles={['Client', 'Admin']}>
        <Profile />
      </RequireRole>
    ),
  },
  {
    path: '/admin/requests',
    element: (
      <RequireRole roles={['Admin']}>
        <AdminRequests />
      </RequireRole>
    ),
  },
]

export default routes
