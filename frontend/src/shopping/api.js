import { api } from '../shared/api'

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

export async function viewCart() {
  const data = await api(ENDPOINTS.viewCart)
  notifyCart(data.items?.length || 0)
  return data
}

export async function addToCart({ isbn, quantity }) {
  const res = await api(ENDPOINTS.addToCart, { isbn, quantity })
  const latest = await api(ENDPOINTS.viewCart).catch(() => null)
  notifyCart(latest?.items?.length ?? 0)
  return res
}

export async function updateCartItem({ isbn, quantity }) {
  await api(ENDPOINTS.updateCart, { isbn, quantity })
  return viewCart()
}

export async function removeCartItem({ isbn }) {
  await api(ENDPOINTS.removeCart, { isbn })
  return viewCart()
}

export async function checkoutOrder({ cardNumber, expiry }) {
  const res = await api(ENDPOINTS.checkout, { cardNumber, expiry })
  notifyCart(0)
  return res
}

export async function getMyOrders() {
  return api(ENDPOINTS.myOrders)
}

export async function getMyOrder(orderId) {
  const list = await api(`${ENDPOINTS.myOrders}?orderId=${encodeURIComponent(orderId)}`)
  return list[0] ?? null
}
