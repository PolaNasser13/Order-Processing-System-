import { CATEGORIES } from '../shared/categories'
import {
  LIMITS,
  collapseSpaces,
  sanitizeDigits,
  sanitizeName,
  sanitizePrice,
  sanitizeText,
  validateInteger,
  validateIsbn,
  validateName,
  validatePrice,
  validateText,
  validateYear,
} from '../shared/validation'

export const BOOK_SANITIZERS = {
  isbn: (v) => sanitizeDigits(v, LIMITS.isbnDigits),
  title: (v) => sanitizeText(v, LIMITS.textMax),
  publicationYear: (v) => sanitizeDigits(v, 4),
  price: sanitizePrice,
  stockQuantity: (v) => sanitizeDigits(v, 6),
  threshold: (v) => sanitizeDigits(v, 6),
  author: sanitizeName,
}

export function checkBookField(key, val) {
  if (key === 'isbn') return validateIsbn(val, { required: true, exact: true })
  if (key === 'title') return validateText(val, 'Title', { required: true, max: LIMITS.textMax })
  if (key === 'publisherId') return String(val || '').trim() ? '' : 'Publisher is required.'
  if (key === 'category') return CATEGORIES.includes(val) ? '' : 'Select a valid category.'
  if (key === 'publicationYear') return validateYear(val, { required: false })
  if (key === 'price') return validatePrice(val, { required: true })
  if (key === 'stockQuantity') return validateInteger(val, 'Stock quantity', { required: true, min: 0 })
  if (key === 'threshold') return validateInteger(val, 'Threshold', { required: true, min: 0 })
  return ''
}

export function validateAllBookFields(form) {
  const cleaned = {
    ...form,
    isbn: form.isbn.trim(),
    title: form.title.trim(),
    publicationYear: String(form.publicationYear || '').trim(),
    price: String(form.price || '').trim(),
    stockQuantity: String(form.stockQuantity ?? '').trim(),
    threshold: String(form.threshold ?? '').trim(),
    authors: form.authors.map((a) => collapseSpaces(a)),
  }
  const errors = {}
  const keys = ['isbn', 'title', 'publisherId', 'category', 'publicationYear', 'price', 'stockQuantity', 'threshold']
  keys.forEach((k) => { errors[k] = checkBookField(k, cleaned[k]) })
  const seen = new Set()
  const authorErrors = cleaned.authors.map((a) => {
    if (!a) return ''
    const err = validateName(a, 'Author', { required: false })
    if (err) return err
    const key = a.toLowerCase()
    if (seen.has(key)) return 'Duplicate author name.'
    seen.add(key)
    return ''
  })
  const nonEmpty = cleaned.authors.filter(Boolean)
  if (nonEmpty.length === 0) authorErrors[0] = 'At least one author is required.'
  const hasErr = keys.some((k) => Boolean(errors[k])) || authorErrors.some(Boolean)
  return { cleaned, errors, authorErrors, hasErr }
}

export function buildBookPayload(cleaned, coverFile) {
  const cleanAuthors = cleaned.authors.filter(Boolean)
  const hasOriginalStock = cleaned.originalStockQuantity !== undefined && cleaned.originalStockQuantity !== ''
  if (!coverFile) {
    const payload = { ...cleaned, authors: cleanAuthors }
    if (!hasOriginalStock) delete payload.originalStockQuantity
    return payload
  }
  const fd = new FormData()
  fd.append('isbn', cleaned.isbn)
  fd.append('title', cleaned.title)
  fd.append('publisherId', String(cleaned.publisherId))
  if (cleaned.publicationYear) fd.append('publicationYear', cleaned.publicationYear)
  fd.append('price', cleaned.price)
  fd.append('category', cleaned.category)
  fd.append('stockQuantity', cleaned.stockQuantity)
  if (hasOriginalStock) fd.append('originalStockQuantity', String(cleaned.originalStockQuantity))
  fd.append('threshold', cleaned.threshold)
  cleanAuthors.forEach((a) => fd.append('authors[]', a))
  fd.append('cover', coverFile)
  return fd
}
