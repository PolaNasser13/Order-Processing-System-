import { api } from '../shared/api'

const ENDPOINTS = {
  searchBooks: '/api/books/search.php',
  getBook: '/api/books/detail.php',
  createBook: '/api/books/create.php',
  updateBook: '/api/books/update.php',
  listPublishers: '/api/publishers/list.php',
  savePublisher: '/api/publishers/save.php',
  listPublisherOrders: '/api/publisher-orders/list.php',
  confirmPublisherOrder: '/api/publisher-orders/confirm.php',
}

export async function searchBooks(filters = {}) {
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([k, v]) => {
    if (v) params.set(k, v)
  })
  const query = params.toString()
  return api(query ? `${ENDPOINTS.searchBooks}?${query}` : ENDPOINTS.searchBooks)
}

export async function getBookByIsbn(isbn) {
  return api(`${ENDPOINTS.getBook}?isbn=${encodeURIComponent(isbn)}`)
}

export async function saveBook(payload, isEdit = false) {
  return api(isEdit ? ENDPOINTS.updateBook : ENDPOINTS.createBook, payload)
}

export async function listPublishers() {
  return api(ENDPOINTS.listPublishers)
}

export async function savePublisher(pub) {
  return api(ENDPOINTS.savePublisher, pub)
}

export async function listPublisherOrders(status = '') {
  const url = status ? `${ENDPOINTS.listPublisherOrders}?status=${encodeURIComponent(status)}` : ENDPOINTS.listPublisherOrders
  return api(url)
}

export async function confirmPublisherOrder(publisherOrderId) {
  return api(ENDPOINTS.confirmPublisherOrder, { publisherOrderId })
}
