export const siteName = 'Alexandria'

export function formatPrice(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '0.00'
  return num.toFixed(2)
}

export function formatDate(value) {
  if (!value) return '—'
  const clean = String(value).replace(' ', 'T')
  const date = new Date(clean)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  })
}

export function initialsOf(firstName = '', lastName = '') {
  const a = firstName.trim().charAt(0)
  const b = lastName.trim().charAt(0)
  return (a + b || 'A').toUpperCase()
}
