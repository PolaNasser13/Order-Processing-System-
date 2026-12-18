export function delay(ms = 300) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const mockCustomers = [
  { userId: 15, username: 'ahmed.ali', firstName: 'Ahmed', lastName: 'Ali', email: 'ahmed.ali@alexandria.edu', phone: '01012345678' },
  { userId: 16, username: 'mona.youssef', firstName: 'Mona', lastName: 'Youssef', email: 'mona.y@alexandria.edu', phone: '01087654321' },
  { userId: 17, username: 'khaled.m', firstName: 'Khaled', lastName: 'Mansour', email: 'khaled.m@alexandria.edu', phone: '01144556677' },
  { userId: 18, username: 'nour.din', firstName: 'Nour', lastName: 'El-Din', email: 'nour.din@alexandria.edu', phone: '01299887766' },
]

export const mockAdminOrders = [
  {
    orderId: 1001,
    customerId: 15,
    customerName: 'Ahmed Ali',
    orderDate: '2026-12-03 18:10:00',
    shippingAddress: '14 El-Horreya Avenue, Alexandria',
    totalAmount: 72.50,
    items: [
      { isbn: '9780345539434', title: 'Cosmos', category: 'Science', quantity: 1, unitPrice: 28.00, lineTotal: 28.00 },
      { isbn: '9780520088177', title: 'The Principia: Mathematical Principles of Natural Philosophy', category: 'Science', quantity: 1, unitPrice: 44.50, lineTotal: 44.50 },
    ],
  },
  {
    orderId: 1002,
    customerId: 16,
    customerName: 'Mona Youssef',
    orderDate: '2026-12-05 14:20:00',
    shippingAddress: '8 Stanley Bay Street, Alexandria',
    totalAmount: 98.00,
    items: [
      { isbn: '9780714832470', title: 'The Story of Art', category: 'Art', quantity: 2, unitPrice: 49.00, lineTotal: 98.00 },
    ],
  },
  {
    orderId: 1003,
    customerId: 17,
    customerName: 'Khaled Mansour',
    orderDate: '2026-12-08 09:45:00',
    shippingAddress: '31 Smouha Gardens, Alexandria',
    totalAmount: 105.00,
    items: [
      { isbn: '9780262510875', title: 'Structure and Interpretation of Computer Programs', category: 'Science', quantity: 1, unitPrice: 58.00, lineTotal: 58.00 },
      { isbn: '9780521895248', title: 'The Geography of Strabo', category: 'Geography', quantity: 1, unitPrice: 47.00, lineTotal: 47.00 },
    ],
  },
  {
    orderId: 1004,
    customerId: 15,
    customerName: 'Ahmed Ali',
    orderDate: '2026-12-10 11:25:00',
    shippingAddress: '14 El-Horreya Avenue, Alexandria',
    totalAmount: 43.50,
    items: [
      { isbn: '9780140135152', title: 'Ways of Seeing', category: 'Art', quantity: 1, unitPrice: 19.50, lineTotal: 19.50 },
      { isbn: '9780140449082', title: 'The Histories', category: 'History', quantity: 1, unitPrice: 24.00, lineTotal: 24.00 },
    ],
  },
  {
    orderId: 1005,
    customerId: 18,
    customerName: 'Nour El-Din',
    orderDate: '2026-12-11 16:00:00',
    shippingAddress: '5 Roushdy Boulevard, Alexandria',
    totalAmount: 82.00,
    items: [
      { isbn: '9780140437645', title: 'The Decline and Fall of the Roman Empire', category: 'History', quantity: 1, unitPrice: 54.00, lineTotal: 54.00 },
      { isbn: '9780345539434', title: 'Cosmos', category: 'Science', quantity: 1, unitPrice: 28.00, lineTotal: 28.00 },
    ],
  },
  {
    orderId: 1006,
    customerId: 16,
    customerName: 'Mona Youssef',
    orderDate: '2026-12-12 19:30:00',
    shippingAddress: '8 Stanley Bay Street, Alexandria',
    totalAmount: 65.00,
    items: [
      { isbn: '9781888009194', title: 'The Thirteen Books of Euclid Elements', category: 'Science', quantity: 1, unitPrice: 42.00, lineTotal: 42.00 },
      { isbn: '9781783962433', title: 'Prisoners of Geography', category: 'Geography', quantity: 1, unitPrice: 23.00, lineTotal: 23.00 },
    ],
  },
  {
    orderId: 1007,
    customerId: 17,
    customerName: 'Khaled Mansour',
    orderDate: '2026-12-14 12:15:00',
    shippingAddress: '31 Smouha Gardens, Alexandria',
    totalAmount: 79.50,
    items: [
      { isbn: '9780300179354', title: 'Interaction of Color', category: 'Art', quantity: 2, unitPrice: 26.00, lineTotal: 52.00 },
      { isbn: '9780679772699', title: 'A Short History of Byzantium', category: 'History', quantity: 1, unitPrice: 27.50, lineTotal: 27.50 },
    ],
  },
  {
    orderId: 1008,
    customerId: 15,
    customerName: 'Ahmed Ali',
    orderDate: '2026-12-15 17:05:00',
    shippingAddress: '14 El-Horreya Avenue, Alexandria',
    totalAmount: 36.00,
    items: [
      { isbn: '9781732265103', title: 'The Art of Doing Science and Engineering', category: 'Science', quantity: 1, unitPrice: 36.00, lineTotal: 36.00 },
    ],
  },
  {
    orderId: 1009,
    customerId: 17,
    customerName: 'Khaled Mansour',
    orderDate: '2026-11-22 10:10:00',
    shippingAddress: '31 Smouha Gardens, Alexandria',
    totalAmount: 68.00,
    items: [
      { isbn: '9780345539434', title: 'Cosmos', category: 'Science', quantity: 2, unitPrice: 28.00, lineTotal: 56.00 },
      { isbn: '9780140449082', title: 'The Histories', category: 'History', quantity: 1, unitPrice: 24.00, lineTotal: 24.00 },
    ],
  },
  {
    orderId: 1010,
    customerId: 18,
    customerName: 'Nour El-Din',
    orderDate: '2026-12-16 15:40:00',
    shippingAddress: '5 Roushdy Boulevard, Alexandria',
    totalAmount: 46.00,
    items: [
      { isbn: '9781783962433', title: 'Prisoners of Geography', category: 'Geography', quantity: 2, unitPrice: 23.00, lineTotal: 46.00 },
    ],
  },
]
