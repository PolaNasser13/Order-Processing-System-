import { api } from '../shared/api'
import { delay, mockBooks, mockPublisherOrders, mockPublishers } from './mocks'

const useMocks = true

// pending owner confirmation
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
  if (useMocks) {
    await delay()
    const isbn = (filters.isbn || '').trim().toLowerCase()
    const title = (filters.title || '').trim().toLowerCase()
    const author = (filters.author || '').trim().toLowerCase()
    const publisher = (filters.publisher || '').trim().toLowerCase()
    const category = filters.category || ''

    return mockBooks.filter((b) => {
      if (isbn && !b.isbn.toLowerCase().includes(isbn)) return false
      if (title && !b.title.toLowerCase().includes(title)) return false
      if (author && !b.authors.some((a) => a.toLowerCase().includes(author))) return false
      if (publisher && !b.publisherName.toLowerCase().includes(publisher)) return false
      if (category && b.category !== category) return false
      return true
    }).map((b) => ({ ...b, authors: [...b.authors] }))
  }
  const params = new URLSearchParams()
  Object.entries(filters).forEach(([k, v]) => {
    if (v) params.set(k, v)
  })
  const query = params.toString()
  return api(query ? `${ENDPOINTS.searchBooks}?${query}` : ENDPOINTS.searchBooks)
}

export async function getBookByIsbn(isbn) {
  if (useMocks) {
    await delay()
    const found = mockBooks.find((b) => b.isbn === isbn)
    if (!found) throw new Error('Book not found.')
    return { ...found, authors: [...found.authors] }
  }
  return api(`${ENDPOINTS.getBook}?isbn=${encodeURIComponent(isbn)}`)
}

export async function saveBook(book, isEdit = false) {
  if (useMocks) {
    await delay()
    const stock = Number(book.stockQuantity)
    const threshold = Number(book.threshold)
    const price = Number(book.price)
    if (stock < 0) throw new Error('Stock quantity cannot be negative.')
    if (!(price > 0)) throw new Error('Price must be greater than zero.')
    const pub = mockPublishers.find((p) => String(p.publisherId) === String(book.publisherId))
    const entry = {
      isbn: book.isbn.trim(),
      title: book.title.trim(),
      publisherId: Number(book.publisherId),
      publisherName: pub?.publisherName || '',
      publicationYear: book.publicationYear ? Number(book.publicationYear) : null,
      price,
      category: book.category,
      stockQuantity: stock,
      threshold,
      authors: book.authors.filter((a) => a.trim()),
    }
    const idx = mockBooks.findIndex((b) => b.isbn === entry.isbn)
    if (isEdit) {
      if (idx === -1) throw new Error('Book not found.')
      const prev = mockBooks[idx]
      if (prev.stockQuantity > prev.threshold && entry.stockQuantity < entry.threshold) {
        mockPublisherOrders.unshift({
          publisherOrderId: Date.now(),
          isbn: entry.isbn,
          quantity: 10,
          orderDate: new Date().toISOString().slice(0, 19).replace('T', ' '),
          status: 'Pending',
          confirmedAt: null,
        })
      }
      mockBooks[idx] = entry
    } else {
      if (idx !== -1) throw new Error('A book with this ISBN already exists.')
      mockBooks.unshift(entry)
    }
    return { ...entry }
  }
  return api(isEdit ? ENDPOINTS.updateBook : ENDPOINTS.createBook, book)
}

export async function listPublishers() {
  if (useMocks) {
    await delay()
    return mockPublishers.map((p) => ({ ...p }))
  }
  return api(ENDPOINTS.listPublishers)
}

export async function savePublisher(pub) {
  if (useMocks) {
    await delay()
    if (!pub.publisherName.trim() || !pub.address.trim() || !pub.phone.trim()) {
      throw new Error('All publisher fields are required.')
    }
    if (pub.publisherId) {
      const idx = mockPublishers.findIndex((p) => p.publisherId === pub.publisherId)
      if (idx !== -1) mockPublishers[idx] = { ...pub }
      return { ...pub }
    }
    const created = { ...pub, publisherId: Date.now() }
    mockPublishers.push(created)
    return created
  }
  return api(ENDPOINTS.savePublisher, pub)
}

export async function listPublisherOrders(status = '') {
  if (useMocks) {
    await delay()
    const list = status ? mockPublisherOrders.filter((o) => o.status === status) : mockPublisherOrders
    return list.map((o) => ({ ...o }))
  }
  const url = status ? `${ENDPOINTS.listPublisherOrders}?status=${encodeURIComponent(status)}` : ENDPOINTS.listPublisherOrders
  return api(url)
}

export async function confirmPublisherOrder(publisherOrderId) {
  if (useMocks) {
    await delay()
    const order = mockPublisherOrders.find((o) => o.publisherOrderId === publisherOrderId)
    if (!order || order.status !== 'Pending') throw new Error('Order cannot be confirmed.')
    order.status = 'Confirmed'
    order.confirmedAt = new Date().toISOString().slice(0, 19).replace('T', ' ')
    const book = mockBooks.find((b) => b.isbn === order.isbn)
    if (book) book.stockQuantity += order.quantity
    return { ...order }
  }
  return api(ENDPOINTS.confirmPublisherOrder, { publisherOrderId })
}
