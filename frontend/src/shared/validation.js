export const LIMITS = {
  emailMax: 120,
  emailLocalMax: 64,
  passwordMin: 8,
  passwordMax: 64,
  signInMinLength: 0,
  usernameMin: 3,
  usernameMax: 20,
  nameMax: 50,
  phoneMin: 10,
  phoneMax: 15,
  cardDigitsMin: 13,
  cardDigits: 19,
  expiryDigits: 4,
  isbnDigits: 13,
  yearMin: 1450,
  yearMax: new Date().getFullYear() + 1,
  priceMax: 99999.99,
  quantityMax: 100000,
  addressMin: 5,
  addressMax: 200,
  textMax: 200,
  publisherNameMax: 150,
  searchTextMax: 100,
  coverMaxMB: 2,
  imageTypes: ['image/jpeg', 'image/png', 'image/webp'],
}

const RE_USERNAME_ALLOWED = /[^A-Za-z0-9_.-]/g
const RE_USERNAME_FULL = /^[A-Za-z][A-Za-z0-9_.-]*$/
const RE_ASCII_PW_ALLOWED = /[^\x21-\x7E]/g
const RE_ASCII_PW_FULL = /^[\x21-\x7E]+$/
const RE_EMAIL_ALLOWED = /[^A-Za-z0-9._%+\-@]/g
const RE_EMAIL_ASCII = /^[\x21-\x7E]+$/
const RE_EMAIL_LOCAL = /^[A-Za-z0-9._%+-]+$/
const RE_EMAIL_LABEL = /^[A-Za-z0-9-]+$/
const RE_EMAIL_TLD = /^[A-Za-z]{2,}$/
const RE_NAME_ALLOWED = /[^A-Za-z\u0621-\u0652 '.-]/g
const RE_NAME_FULL = /^[A-Za-z\u0621-\u0652 '.-]+$/
const RE_TEXT_ALLOWED = /[^A-Za-z0-9\u0600-\u06FF .,:;'"!?&()\-/#+]/g
const RE_TEXT_FULL = /^[A-Za-z0-9\u0600-\u06FF .,:;'"!?&()\-/#+]+$/
const RE_SEARCH_ALLOWED = /[^A-Za-z0-9\u0600-\u06FF .,:;'"!?&()\-/#+@_%]/g
const RE_SEARCH_FULL = /^[A-Za-z0-9\u0600-\u06FF .,:;'"!?&()\-/#+@_%]+$/
const RE_DIGITS = /\D/g
const RE_DATE = /^\d{4}-\d{2}-\d{2}$/
const RE_PRICE = /^\d+(\.\d{1,2})?$/

const EMAIL_MSG = 'Enter a valid email address, like name@example.com'

function stripWith(raw, re, hint) {
  const str = String(raw ?? '')
  const value = str.replace(re, '')
  return { value, dropped: value.length !== str.length, hint: value.length !== str.length ? hint : '' }
}

export function sanitizeDigits(raw, maxLen) {
  const base = stripWith(raw, RE_DIGITS, 'Digits only')
  const value = maxLen ? base.value.slice(0, maxLen) : base.value
  return { value, dropped: base.dropped || value.length !== base.value.length, hint: base.dropped ? 'Digits only' : '' }
}

export function sanitizeUsername(raw) {
  const base = stripWith(raw, RE_USERNAME_ALLOWED, 'English characters only')
  const value = base.value.slice(0, LIMITS.usernameMax)
  return { value, dropped: base.dropped, hint: base.hint }
}

export function sanitizePassword(raw) {
  const base = stripWith(raw, RE_ASCII_PW_ALLOWED, 'English characters only')
  const value = base.value.slice(0, LIMITS.passwordMax)
  return { value, dropped: base.dropped, hint: base.hint }
}

export function sanitizeEmail(raw) {
  const base = stripWith(raw, RE_EMAIL_ALLOWED, 'English characters only')
  const value = base.value.slice(0, LIMITS.emailMax)
  return { value, dropped: base.dropped, hint: base.hint }
}

export function sanitizeName(raw) {
  const base = stripWith(raw, RE_NAME_ALLOWED, 'English or Arabic characters only')
  const value = base.value.slice(0, LIMITS.nameMax)
  return { value, dropped: base.dropped, hint: base.hint }
}

export function sanitizeText(raw, maxLen = LIMITS.textMax) {
  const base = stripWith(raw, RE_TEXT_ALLOWED, 'English or Arabic characters only')
  const value = base.value.slice(0, maxLen)
  return { value, dropped: base.dropped, hint: base.hint }
}

export function sanitizeSearchText(raw, maxLen = LIMITS.searchTextMax) {
  const base = stripWith(raw, RE_SEARCH_ALLOWED, 'English or Arabic characters only')
  const value = base.value.slice(0, maxLen)
  return { value, dropped: base.dropped, hint: base.hint }
}

export function sanitizePrice(raw) {
  const str = String(raw ?? '')
  let value = str.replace(/[^0-9.]/g, '')
  const firstDot = value.indexOf('.')
  if (firstDot !== -1) {
    value = value.slice(0, firstDot + 1) + value.slice(firstDot + 1).replace(/\./g, '')
  }
  const dropped = value !== str
  return { value, dropped, hint: dropped ? 'Digits only' : '' }
}

export function collapseSpaces(raw) {
  return String(raw ?? '').replace(/\s+/g, ' ').trim()
}

export function formatCardDisplay(raw) {
  const digits = String(raw ?? '').replace(RE_DIGITS, '').slice(0, LIMITS.cardDigits)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function formatExpiryDisplay(raw) {
  const digits = String(raw ?? '').replace(RE_DIGITS, '').slice(0, LIMITS.expiryDigits)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export function validateUsername(raw, { required = true, checkLength = true } = {}) {
  const v = String(raw ?? '').trim()
  if (!v) return required ? 'Username is required.' : ''
  if (!RE_USERNAME_FULL.test(v)) return 'Start with a letter; use English letters, digits, _, ., or -.'
  if (checkLength && v.length < LIMITS.usernameMin) return `Use at least ${LIMITS.usernameMin} characters.`
  if (v.length > LIMITS.usernameMax) return `Use at most ${LIMITS.usernameMax} characters.`
  return ''
}

export function validatePassword(raw, { required = true, minLength = LIMITS.passwordMin } = {}) {
  const v = String(raw ?? '')
  if (!v) return required ? 'Password is required.' : ''
  if (!RE_ASCII_PW_FULL.test(v)) return 'Use printable English characters with no spaces.'
  if (minLength > 0 && v.length < minLength) return `Use at least ${minLength} characters.`
  if (v.length > LIMITS.passwordMax) return `Use at most ${LIMITS.passwordMax} characters.`
  return ''
}

export function validateEmail(raw, { required = true } = {}) {
  const v = String(raw ?? '').trim()
  if (!v) return required ? 'Email address is required.' : ''
  if (v.length > LIMITS.emailMax || !RE_EMAIL_ASCII.test(v)) return EMAIL_MSG
  const parts = v.split('@')
  if (parts.length !== 2) return EMAIL_MSG
  const [local, domain] = parts
  if (!local || local.length > LIMITS.emailLocalMax) return EMAIL_MSG
  if (!RE_EMAIL_LOCAL.test(local) || local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return EMAIL_MSG
  }
  if (!domain || !domain.includes('.') || domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
    return EMAIL_MSG
  }
  const labels = domain.split('.')
  for (const label of labels) {
    if (!label || label.length > 63 || !RE_EMAIL_LABEL.test(label) || label.startsWith('-') || label.endsWith('-')) {
      return EMAIL_MSG
    }
  }
  if (!RE_EMAIL_TLD.test(labels[labels.length - 1])) return EMAIL_MSG
  return ''
}

export function validateName(raw, label = 'Name', { required = true } = {}) {
  const v = collapseSpaces(raw)
  if (!v) return required ? `${label} is required.` : ''
  if (!RE_NAME_FULL.test(v)) return `${label} must use English or Arabic letters, spaces, hyphens, apostrophes, or dots.`
  if (v.length > LIMITS.nameMax) return `${label} must be ${LIMITS.nameMax} characters or fewer.`
  return ''
}

export function validatePhone(raw, { required = true } = {}) {
  const v = String(raw ?? '').trim()
  if (!v) return required ? 'Phone number is required.' : ''
  if (!/^\d+$/.test(v)) return 'Digits only.'
  if (v.length < LIMITS.phoneMin || v.length > LIMITS.phoneMax) {
    return `Enter ${LIMITS.phoneMin} to ${LIMITS.phoneMax} digits.`
  }
  return ''
}

export function validateAddress(raw, { required = true } = {}) {
  const v = String(raw ?? '').trim()
  if (!v) return required ? 'Address is required.' : ''
  if (!RE_TEXT_FULL.test(v)) return 'Use English or Arabic characters only.'
  if (v.length < LIMITS.addressMin) return `Use at least ${LIMITS.addressMin} characters.`
  if (v.length > LIMITS.addressMax) return `Use at most ${LIMITS.addressMax} characters.`
  return ''
}

export function validateText(raw, label = 'Text', { required = true, max = LIMITS.textMax, search = false } = {}) {
  const v = String(raw ?? '').trim()
  if (!v) return required ? `${label} is required.` : ''
  const re = search ? RE_SEARCH_FULL : RE_TEXT_FULL
  if (!re.test(v)) return 'Use English or Arabic characters only.'
  if (v.length > max) return `${label} must be ${max} characters or fewer.`
  return ''
}

export function validateIsbn(raw, { required = true, exact = true } = {}) {
  const v = String(raw ?? '').trim()
  if (!v) return required ? 'ISBN is required.' : ''
  if (!/^\d+$/.test(v)) return 'Digits only.'
  if (exact && v.length !== LIMITS.isbnDigits) return `ISBN must be exactly ${LIMITS.isbnDigits} digits.`
  if (!exact && v.length > LIMITS.isbnDigits) return `ISBN must be at most ${LIMITS.isbnDigits} digits.`
  return ''
}

export function validateYear(raw, { required = false } = {}) {
  const v = String(raw ?? '').trim()
  if (!v) return required ? 'Publication year is required.' : ''
  if (!/^\d{4}$/.test(v)) return 'Enter a 4-digit year.'
  const n = Number(v)
  if (n < LIMITS.yearMin || n > LIMITS.yearMax) return `Enter a year from ${LIMITS.yearMin} to ${LIMITS.yearMax}.`
  return ''
}

export function validatePrice(raw, { required = true } = {}) {
  const v = String(raw ?? '').trim()
  if (!v) return required ? 'Price is required.' : ''
  if (!RE_PRICE.test(v)) return 'Enter a valid price with up to 2 decimals.'
  const n = Number(v)
  if (!(n > 0)) return 'Price must be greater than 0.'
  if (n > LIMITS.priceMax) return `Price must be ${LIMITS.priceMax} or less.`
  return ''
}

export function validateInteger(raw, label = 'Quantity', { required = true, min = 0, max = LIMITS.quantityMax } = {}) {
  const v = String(raw ?? '').trim()
  if (!v) return required ? `${label} is required.` : ''
  if (!/^\d+$/.test(v)) return 'Digits only.'
  const n = Number(v)
  if (!Number.isSafeInteger(n) || n < min) return `${label} must be at least ${min}.`
  if (n > max) return `${label} must be ${max} or less.`
  return ''
}

export function validateCartQuantity(qty, stock) {
  const err = validateInteger(String(qty ?? ''), 'Quantity', { required: true, min: 1, max: LIMITS.quantityMax })
  if (err) return err
  if (Number(qty) > Number(stock)) return `Only ${stock} in stock`
  return ''
}

export function validateCardNumber(raw) {
  const digits = String(raw ?? '').trim().replace(/[ -]/g, '')
  if (!digits) return 'Card number is required.'
  if (!/^\d+$/.test(digits)) return 'Invalid card number.'
  if (digits.length < LIMITS.cardDigitsMin || digits.length > LIMITS.cardDigits) {
    return `Enter ${LIMITS.cardDigitsMin} to ${LIMITS.cardDigits} card digits.`
  }
  let sum = 0
  let double = false
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i])
    if (double) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    double = !double
  }
  if (sum % 10 !== 0) return 'Invalid card number.'
  return ''
}

export function validateExpiry(raw) {
  const v = String(raw ?? '').trim()
  const digits = v.replace(RE_DIGITS, '')
  if (!digits) return 'Expiry date is required.'
  if (digits.length !== LIMITS.expiryDigits) return `Enter ${LIMITS.expiryDigits} digits as MM/YY.`
  const match = v.match(/^(0[1-9]|1[0-2])\/(\d{2})$/)
  if (!match) return 'Invalid or expired card.'
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  const now = new Date()
  if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
    return 'Invalid or expired card.'
  }
  return ''
}

export function validateImageFile(file, label = 'Image') {
  if (!file) return ''
  if (!LIMITS.imageTypes.includes(file.type)) {
    return `${label} must be a JPEG, PNG, or WebP file.`
  }
  if (file.size > LIMITS.coverMaxMB * 1024 * 1024) {
    return `${label} must be ${LIMITS.coverMaxMB} MB or smaller.`
  }
  return ''
}

function validateDate(raw, label = 'Date', { required = true } = {}) {
  const v = String(raw ?? '').trim()
  if (!v) return required ? `${label} is required.` : ''
  if (!RE_DATE.test(v)) return `Enter a valid ${label.toLowerCase()}.`
  const [y, m, d] = v.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
    return `Enter a valid ${label.toLowerCase()}.`
  }
  return ''
}

export function validateDateRange(start, end) {
  const e1 = validateDate(start, 'Start date')
  if (e1) return { startDate: e1, endDate: '' }
  const e2 = validateDate(end, 'End date')
  if (e2) return { startDate: '', endDate: e2 }
  if (String(end ?? '').trim() < String(start ?? '').trim()) return { startDate: '', endDate: 'End date cannot be before start date.' }
  return { startDate: '', endDate: '' }
}

export function focusFirstInvalid(formEl) {
  if (!formEl) return
  const target = formEl.querySelector('[aria-invalid="true"]')
  if (!target) return
  target.focus()
  target.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
}
