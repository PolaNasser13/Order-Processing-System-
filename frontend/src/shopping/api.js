import { mockBooks } from '../catalog/mocks'
import { api } from '../shared/api'
import { delay, mockOrders, readMockCart, runMockCheckout, writeMockCart } from './mocks'

const useMocks = true

const ENDPOINTS = {
  viewCart: '/api/cart/view.php',
  addToCart: '/api/cart/add.php',
  updateCart: '/api/cart/update.php',
  removeCart: '/api/cart/remove.php',
  checkout: '/api/orders/checkout.php',
  myOrders: '/api/orders/my-orders.php',
}

function notifyCart(count) {
  window.dispatchEvent(new CustomEvent('cart-changed', { detail: { count } }))
}

function buildMockCartSnapshot() {
  const items = readMockCart().map((it) => {
    const live = mockBooks.find((b) => b.isbn === it.isbn)
    const stockQuantity = live ? live.stockQuantity : it.stockQuantity
    const unitPrice = live ? live.price : it.unitPrice
    const category = live ? live.category : (it.category || 'Science')
    const coverUrl = live ? (live.coverUrl ?? null) : (it.coverUrl ?? null)
    return { ...it, category, coverUrl, unitPrice, stockQuantity, lineTotal: Number((unitPrice * it.quantity).toFixed(2)) }
  })
  const totalAmount = Number(items.reduce((s, i) => s + i.lineTotal, 0).toFixed(2))
  return { items, totalAmount }
}

export async function viewCart() {
  if (useMocks) {
    await delay()
    const snapshot = buildMockCartSnapshot()
    notifyCart(snapshot.items.length)
    return snapshot
  }
  const data = await api(ENDPOINTS.viewCart)
  notifyCart(data.items?.length || 0)
  return data
}

export async function addToCart({ isbn, quantity }) {
  if (useMocks) {
    await delay()
    const book = mockBooks.find((b) => b.isbn === isbn)
    if (!book) throw new Error('Book not found.')
    const items = readMockCart()
    const existing = items.find((i) => i.isbn === isbn)
    const nextQty = (existing ? existing.quantity : 0) + quantity
    if (nextQty > book.stockQuantity) throw new Error('Not enough copies in stock.')
    if (existing) {
      existing.quantity = nextQty
      existing.lineTotal = nextQty * book.price
      existing.coverUrl = book.coverUrl ?? null
    } else {
      items.push({ isbn: book.isbn, title: book.title, category: book.category, coverUrl: book.coverUrl ?? null, unitPrice: book.price, quantity, stockQuantity: book.stockQuantity, lineTotal: quantity * book.price })
    }
    writeMockCart(items)
    notifyCart(items.length)
    return { count: items.length }
  }
  const res = await api(ENDPOINTS.addToCart, { isbn, quantity })
  const latest = await api(ENDPOINTS.viewCart).catch(() => null)
  notifyCart(latest?.items?.length ?? 0)
  return res
}

export async function updateCartItem({ isbn, quantity }) {
  if (useMocks) {
    await delay(150)
    const items = readMockCart()
    const target = items.find((i) => i.isbn === isbn)
    const live = mockBooks.find((b) => b.isbn === isbn)
    if (!target || !live) throw new Error('Item not found.')
    if (quantity < 1 || quantity > live.stockQuantity) throw new Error('Invalid quantity for available stock.')
    target.quantity = quantity
    target.lineTotal = Number((quantity * live.price).toFixed(2))
    writeMockCart(items)
    const snapshot = buildMockCartSnapshot()
    notifyCart(snapshot.items.length)
    return snapshot
  }
  await api(ENDPOINTS.updateCart, { isbn, quantity })
  return viewCart()
}

export async function removeCartItem({ isbn }) {
  if (useMocks) {
    await delay(100)
    const items = readMockCart().filter((i) => i.isbn !== isbn)
    writeMockCart(items)
    const snapshot = buildMockCartSnapshot()
    notifyCart(snapshot.items.length)
    return snapshot
  }
  await api(ENDPOINTS.removeCart, { isbn })
  return viewCart()
}

export async function checkoutOrder({ cardNumber, expiry }) {
  if (useMocks) {
    await delay()
    const result = runMockCheckout(cardNumber, expiry)
    notifyCart(0)
    return result
  }
  const res = await api(ENDPOINTS.checkout, { cardNumber, expiry })
  notifyCart(0)
  return res
}

export async function getMyOrders() {
  if (useMocks) {
    await delay()
    return mockOrders.map((o) => ({
      ...o,
      items: o.items.map((i) => {
        const live = mockBooks.find((b) => b.isbn === i.isbn)
        return {
          ...i,
          category: live?.category || i.category || 'Science',
          coverUrl: live?.coverUrl ?? i.coverUrl ?? null,
        }
      }),
    }))
  }
  return api(ENDPOINTS.myOrders)
}
