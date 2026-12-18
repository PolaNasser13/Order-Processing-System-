import { RequireRole } from '../shared/RequireRole'
import { BookForm } from './BookForm'
import { BookSearch } from './BookSearch'
import { PublisherOrders } from './PublisherOrders'
import { Publishers } from './Publishers'

const routes = [
  {
    path: '/books',
    element: (
      <RequireRole roles={['Client', 'Admin']}>
        <BookSearch />
      </RequireRole>
    ),
  },
  {
    path: '/admin/books/new',
    element: (
      <RequireRole roles={['Admin']}>
        <BookForm />
      </RequireRole>
    ),
  },
  {
    path: '/admin/books/:isbn/edit',
    element: (
      <RequireRole roles={['Admin']}>
        <BookForm />
      </RequireRole>
    ),
  },
  {
    path: '/admin/publishers',
    element: (
      <RequireRole roles={['Admin']}>
        <Publishers />
      </RequireRole>
    ),
  },
  {
    path: '/admin/publisher-orders',
    element: (
      <RequireRole roles={['Admin']}>
        <PublisherOrders />
      </RequireRole>
    ),
  },
]

export default routes
