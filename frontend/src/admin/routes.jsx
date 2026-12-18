import { RequireRole } from '../shared/RequireRole'
import { AdminOrderDetails } from './AdminOrderDetails'
import { CustomerOrders } from './CustomerOrders'
import { Customers } from './Customers'
import { Reports } from './Reports'

const routes = [
  { path: '/admin/customers', element: <RequireRole roles={['Admin']}><Customers /></RequireRole> },
  { path: '/admin/customers/:userId', element: <RequireRole roles={['Admin']}><CustomerOrders /></RequireRole> },
  { path: '/admin/orders/:orderId', element: <RequireRole roles={['Admin']}><AdminOrderDetails /></RequireRole> },
  { path: '/admin/reports', element: <RequireRole roles={['Admin']}><Reports /></RequireRole> },
]

export default routes
