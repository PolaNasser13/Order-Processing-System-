import { RequireRole } from '../shared/RequireRole'
import { Cart } from './Cart'
import { Checkout } from './Checkout'
import { MyOrders } from './MyOrders'
import { OrderConfirmation } from './OrderConfirmation'
import { OrderDetails } from './OrderDetails'

const routes = [
  { path: '/cart', element: <RequireRole roles={['Client']}><Cart /></RequireRole> },
  { path: '/checkout', element: <RequireRole roles={['Client']}><Checkout /></RequireRole> },
  { path: '/order-confirmation/:orderId', element: <RequireRole roles={['Client']}><OrderConfirmation /></RequireRole> },
  { path: '/orders', element: <RequireRole roles={['Client']}><MyOrders /></RequireRole> },
  { path: '/orders/:orderId', element: <RequireRole roles={['Client']}><OrderDetails /></RequireRole> },
]

export default routes
