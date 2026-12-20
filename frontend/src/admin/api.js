import { api } from '../shared/api'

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
  const cleanQuery = query.trim()
  return api(
    cleanQuery
      ? `${ENDPOINTS.searchCustomers}?q=${encodeURIComponent(cleanQuery)}`
      : ENDPOINTS.searchCustomers
  )
}

export async function getCustomerOrders(userId) {
  return api(`${ENDPOINTS.customerOrders}?userId=${encodeURIComponent(userId)}`)
}

export async function getAdminOrderDetail(orderId) {
  return api(`${ENDPOINTS.orderDetail}?orderId=${encodeURIComponent(orderId)}`)
}

export async function getSalesReport({ startDate, endDate }) {
  return api(
    `${ENDPOINTS.salesReport}?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`
  )
}

export async function getTopCustomersReport() {
  return api(ENDPOINTS.topCustomers)
}

export async function getTopBooksReport(category) {
  return api(`${ENDPOINTS.topBooks}?category=${encodeURIComponent(category)}`)
}

export async function getBookOrdersReport(isbn) {
  return api(`${ENDPOINTS.bookOrdersCount}?isbn=${encodeURIComponent(isbn.trim())}`)
}

export async function getPendingOrdersReport() {
  return api(ENDPOINTS.pendingOrders)
}