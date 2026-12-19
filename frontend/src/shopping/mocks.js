import { readMockClientProfile } from '../auth/mocks'
import { mockBooks, mockPublisherOrders } from '../catalog/mocks'

export function delay(ms = 300) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const CART_KEY = 'alexbook_mock_cart'

export const mockOrders = [
  {
    orderId: 1001,
    customerId: 15,
    orderDate: '2026-12-03 18:10:00',
    shippingAddress: '14 El-Horreya Avenue, Cairo',
    totalAmount: 72.50,
    items: [
      { isbn: '9780345539434', title: 'Cosmos', quantity: 1, unitPrice: 28.00, lineTotal: 28.00 },
      { isbn: '9780520088177', title: 'The Principia: Mathematical Principles of Natural Philosophy', quantity: 1, unitPrice: 44.50, lineTotal: 44.50 },
    ],
  },
  {
    orderId: 1004,
    customerId: 15,
    orderDate: '2026-12-10 11:25:00',
    shippingAddress: '14 El-Horreya Avenue, Cairo',
    totalAmount: 43.50,
    items: [
      { isbn: '9780140135152', title: 'Ways of Seeing', quantity: 1, unitPrice: 19.50, lineTotal: 19.50 },
      { isbn: '9780140449082', title: 'The Histories', quantity: 1, unitPrice: 24.00, lineTotal: 24.00 },
    ],
  },
]

export function readMockCart() {
  try {
    return JSON.parse(window.sessionStorage.getItem(CART_KEY) || '[]')
  } catch {
    return []
  }
}

export function writeMockCart(items) {
  window.sessionStorage.setItem(CART_KEY, JSON.stringify(items))
}

function luhnValid(raw) {
  const digits = raw.replace(/\D/g, '')
  if (digits.length < 13 || digits.length > 19) return false
  let sum = 0
  let alt = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i])
    if (alt) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
    alt = !alt
  }
  return sum % 10 === 0
}

function expiryValid(raw) {
  const match = /^(\d{2})\/(\d{2})$/.exec((raw || '').trim())
  if (!match) return false
  const mm = Number(match[1])
  const yy = 2000 + Number(match[2])
  if (mm < 1 || mm > 12) return false
  const now = new Date()
  return yy > now.getFullYear() || (yy === now.getFullYear() && mm >= now.getMonth() + 1)
}

export function runMockCheckout(cardNumber, expiry) {
  if (!luhnValid(cardNumber)) throw new Error('Credit card number is invalid.')
  if (!expiryValid(expiry)) throw new Error('Expiry date must be valid and not in the past (MM/YY).')
  const items = readMockCart()
  if (items.length === 0) throw new Error('Your cart is empty.')
  for (const item of items) {
    const book = mockBooks.find((b) => b.isbn === item.isbn)
    if (!book || book.stockQuantity < item.quantity) throw new Error(`Not enough stock for ${item.title}.`)
  }
  const orderItems = items.map((item) => {
    const book = mockBooks.find((b) => b.isbn === item.isbn)
    const prevStock = book.stockQuantity
    book.stockQuantity -= item.quantity
    if (prevStock > book.threshold && book.stockQuantity < book.threshold) {
      mockPublisherOrders.unshift({ publisherOrderId: Date.now(), isbn: book.isbn, quantity: 10, orderDate: new Date().toISOString().slice(0, 19).replace('T', ' '), status: 'Pending', confirmedAt: null })
    }
    return { isbn: book.isbn, title: book.title, category: book.category, coverUrl: book.coverUrl ?? null, quantity: item.quantity, unitPrice: book.price, lineTotal: Number((book.price * item.quantity).toFixed(2)) }
  })
  const totalAmount = Number(orderItems.reduce((s, i) => s + i.lineTotal, 0).toFixed(2))
  const client = readMockClientProfile()
  const created = {
    orderId: 1005 + mockOrders.length,
    customerId: client.userId,
    orderDate: new Date().toISOString().slice(0, 19).replace('T', ' '),
    shippingAddress: client.shippingAddress || 'Address on file',
    totalAmount,
    items: orderItems,
  }
  mockOrders.unshift(created)
  writeMockCart([])
  return { orderId: created.orderId, customerId: created.customerId, orderDate: created.orderDate, totalAmount: created.totalAmount }
}

if (typeof window !== 'undefined') {
  window.addEventListener('user-signed-out', () => {
    window.sessionStorage.removeItem(CART_KEY)
  })
}
