import { mockBooks, mockPublisherOrders } from '../catalog/mocks'
import { api } from '../shared/api'
import { delay, mockAdminOrders, mockCustomers } from './mocks'

const useMocks = true

// pending owner confirmation
const ENDPOINTS = {
  searchCustomers: '/api/admin/orders/customers.php',
  customerOrders: '/api/admin/orders/customer-orders.php',
  orderDetail: '/api/admin/orders/detail.php',
  salesReport: '/api/reports/sales.php',
  topCustomers: '/api/reports/top-customers.php',
  topBooks: '/api/reports/top-books.php',
  bookOrdersCount: '/api/reports/book-orders.php',
  pendingOrders: '/api/reports/pending-orders.php',
}

export async function searchCustomers(query = '') {
  if (useMocks) {
    await delay()
    const q = query.trim().toLowerCase()
    return mockCustomers
      .filter((c) => !q || `${c.firstName} ${c.lastName} ${c.username} ${c.email}`.toLowerCase().includes(q))
      .map((c) => ({ ...c, orderCount: mockAdminOrders.filter((o) => o.customerId === c.userId).length }))
  }
  return api(query ? `${ENDPOINTS.searchCustomers}?q=${encodeURIComponent(query)}` : ENDPOINTS.searchCustomers)
}

export async function getCustomerOrders(userId) {
  if (useMocks) {
    await delay()
    const customer = mockCustomers.find((c) => String(c.userId) === String(userId))
    if (!customer) throw new Error('Customer not found.')
    const orders = mockAdminOrders.filter((o) => String(o.customerId) === String(userId)).map((o) => ({ ...o }))
    return { customer: { ...customer }, orders }
  }
  return api(`${ENDPOINTS.customerOrders}?userId=${encodeURIComponent(userId)}`)
}

export async function getAdminOrderDetail(orderId) {
  if (useMocks) {
    await delay()
    const found = mockAdminOrders.find((o) => String(o.orderId) === String(orderId))
    if (!found) throw new Error('Order not found.')
    return {
      ...found,
      items: found.items.map((i) => {
        const live = mockBooks.find((b) => b.isbn === i.isbn)
        return {
          ...i,
          category: live?.category || i.category || 'Science',
          coverUrl: live?.coverUrl ?? i.coverUrl ?? null,
        }
      }),
    }
  }
  return api(`${ENDPOINTS.orderDetail}?orderId=${encodeURIComponent(orderId)}`)
}

export async function getSalesReport({ startDate, endDate }) {
  if (useMocks) {
    await delay()
    const start = new Date(`${startDate}T00:00:00`)
    const end = new Date(`${endDate}T23:59:59`)
    let totalCopies = 0
    let totalPrice = 0
    mockAdminOrders.forEach((o) => {
      const d = new Date(o.orderDate.replace(' ', 'T'))
      if (d >= start && d <= end) {
        o.items.forEach((i) => {
          totalCopies += i.quantity
          totalPrice += i.lineTotal
        })
      }
    })
    return { totalCopies, totalPrice: Number(totalPrice.toFixed(2)) }
  }
  return api(`${ENDPOINTS.salesReport}?start=${encodeURIComponent(startDate)}&end=${encodeURIComponent(endDate)}`)
}

export async function getTopCustomersReport() {
  if (useMocks) {
    await delay()
    const cutoff = new Date()
    cutoff.setMonth(cutoff.getMonth() - 3)
    const totals = {}
    mockAdminOrders.forEach((o) => {
      const d = new Date(o.orderDate.replace(' ', 'T'))
      if (d >= cutoff) {
        totals[o.customerId] = (totals[o.customerId] || 0) + o.totalAmount
      }
    })
    return Object.entries(totals)
      .map(([id, totalAmount]) => {
        const c = mockCustomers.find((u) => String(u.userId) === id)
        return { customerId: Number(id), customerName: c ? `${c.firstName} ${c.lastName}` : `Client #${id}`, totalAmount: Number(totalAmount.toFixed(2)) }
      })
      .sort((a, b) => b.totalAmount - a.totalAmount)
      .slice(0, 5)
  }
  return api(ENDPOINTS.topCustomers)
}

export async function getTopBooksReport(category) {
  if (useMocks) {
    await delay()
    const counts = {}
    mockAdminOrders.forEach((o) => {
      o.items.forEach((i) => {
        if (i.category === category) {
          if (!counts[i.isbn]) counts[i.isbn] = { isbn: i.isbn, title: i.title, copiesSold: 0 }
          counts[i.isbn].copiesSold += i.quantity
        }
      })
    })
    return Object.values(counts).sort((a, b) => b.copiesSold - a.copiesSold).slice(0, 3)
  }
  return api(`${ENDPOINTS.topBooks}?category=${encodeURIComponent(category)}`)
}

export async function getBookOrdersReport(isbn) {
  if (useMocks) {
    await delay()
    const clean = isbn.trim()
    const book = mockBooks.find((b) => b.isbn === clean)
    if (!book) return null
    const orderCount = mockPublisherOrders.filter((o) => o.isbn === clean).length
    return { isbn: book.isbn, title: book.title, orderCount }
  }
  return api(`${ENDPOINTS.bookOrdersCount}?isbn=${encodeURIComponent(isbn)}`)
}

export async function getPendingOrdersReport() {
  if (useMocks) {
    await delay()
    return mockPublisherOrders.filter((o) => o.status === 'Pending').map((o) => ({ ...o }))
  }
  return api(ENDPOINTS.pendingOrders)
}
