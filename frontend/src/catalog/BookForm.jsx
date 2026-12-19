import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { Field } from '../shared/Field'
import { Icon } from '../shared/Icon'
import { PageHeader } from '../shared/PageHeader'
import { useToast } from '../shared/Toast'
import { useHintFlash } from '../shared/useHintFlash'
import { LIMITS, collapseSpaces, focusFirstInvalid, validateImageFile, validateName } from '../shared/validation'
import { getBookByIsbn, listPublishers, saveBook } from './api'
import { BookCoverInput } from './BookCoverInput'
import { BOOK_SANITIZERS, buildBookPayload, checkBookField, validateAllBookFields } from './bookFormRules'
import { CATEGORIES } from '../shared/categories'
import './BookForm.css'

const EMPTY = { isbn: '', title: '', publisherId: '', publicationYear: '', price: '', category: 'Science', stockQuantity: '0', originalStockQuantity: '', threshold: '5', authors: [''] }

export function BookForm() {
  const { isbn } = useParams()
  const isEdit = Boolean(isbn)
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { hints, sanitizeEvent } = useHintFlash()
  const formRef = useRef(null)
  const blobUrlRef = useRef('')

  const [form, setForm] = useState(EMPTY)
  const [touched, setTouched] = useState({})
  const [errors, setErrors] = useState({})
  const [authorErrors, setAuthorErrors] = useState([''])
  const [publishers, setPublishers] = useState([])
  const [coverFile, setCoverFile] = useState(null)
  const [existingCover, setExistingCover] = useState('')
  const [coverPreview, setCoverPreview] = useState('')
  const [coverError, setCoverError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [submitError, setSubmitError] = useState('')

  useEffect(() => () => { if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current) }, [])

  useEffect(() => {
    let active = true
    Promise.all([listPublishers(), isEdit ? getBookByIsbn(isbn) : Promise.resolve(null)])
      .then(([pubs, book]) => {
        if (!active) return
        setPublishers(pubs)
        if (book) {
          const auths = book.authors?.length ? book.authors : ['']
          setForm({
            isbn: book.isbn, title: book.title, publisherId: String(book.publisherId),
            publicationYear: book.publicationYear ? String(book.publicationYear) : '',
            price: String(book.price), category: book.category,
            stockQuantity: String(book.stockQuantity), originalStockQuantity: String(book.stockQuantity), threshold: String(book.threshold), authors: auths,
          })
          setAuthorErrors(auths.map(() => ''))
          setExistingCover(book.coverUrl || '')
          setCoverPreview(book.coverUrl || '')
        } else if (pubs[0]) {
          setForm((prev) => ({ ...prev, publisherId: String(pubs[0].publisherId) }))
        }
      })
      .catch((err) => { if (active) setLoadError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [isbn, isEdit])

  const onField = (k) => (e) => {
    const san = BOOK_SANITIZERS[k]
    const next = san ? sanitizeEvent(k, e, san) : e.target.value
    setForm((prev) => ({ ...prev, [k]: next }))
    if (touched[k]) setErrors((p) => ({ ...p, [k]: checkBookField(k, next) }))
  }

  const onBlur = (k) => () => {
    const clean = String(form[k] ?? '').trim()
    setForm((prev) => ({ ...prev, [k]: clean }))
    setTouched((p) => ({ ...p, [k]: true }))
    setErrors((p) => ({ ...p, [k]: checkBookField(k, clean) }))
  }

  const onAuthor = (idx) => (e) => {
    const next = sanitizeEvent(`author-${idx}`, e, BOOK_SANITIZERS.author)
    setForm((prev) => ({ ...prev, authors: prev.authors.map((a, i) => (i === idx ? next : a)) }))
    if (touched[`author-${idx}`]) {
      setAuthorErrors((p) => p.map((err, i) => (i === idx ? validateName(next, 'Author', { required: idx === 0 }) : err)))
    }
  }

  const onAuthorBlur = (idx) => () => {
    const clean = collapseSpaces(form.authors[idx])
    setForm((prev) => ({ ...prev, authors: prev.authors.map((a, i) => (i === idx ? clean : a)) }))
    setTouched((p) => ({ ...p, [`author-${idx}`]: true }))
    setAuthorErrors((p) => p.map((err, i) => (i === idx ? validateName(clean, 'Author', { required: idx === 0 && !form.authors.some((x, j) => j !== idx && x.trim()) }) : err)))
  }

  const handleCoverPick = (file) => {
    const msg = validateImageFile(file, 'Cover image')
    if (msg) { setCoverError(msg); return }
    setCoverError('')
    if (blobUrlRef.current) URL.revokeObjectURL(blobUrlRef.current)
    const nextUrl = URL.createObjectURL(file)
    blobUrlRef.current = nextUrl
    setCoverFile(file)
    setCoverPreview(nextUrl)
  }

  const handleCoverRemove = () => {
    if (blobUrlRef.current) { URL.revokeObjectURL(blobUrlRef.current); blobUrlRef.current = '' }
    setCoverFile(null)
    setCoverError('')
    setCoverPreview(existingCover)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    const { cleaned, errors: nextErrs, authorErrors: nextAuthErrs, hasErr } = validateAllBookFields(form)
    setForm(cleaned)
    setErrors(nextErrs)
    setAuthorErrors(nextAuthErrs)
    setTouched(Object.fromEntries([...Object.keys(nextErrs), ...cleaned.authors.map((_, i) => `author-${i}`)].map((k) => [k, true])))
    if (hasErr || coverError) {
      queueMicrotask(() => focusFirstInvalid(formRef.current))
      return
    }
    setSaving(true)
    try {
      await saveBook(buildBookPayload(cleaned, coverFile), isEdit)
      showToast(isEdit ? 'Book updated.' : 'Book added.')
      navigate('/books')
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const f = (k) => ({ value: form[k], onChange: onField(k), onBlur: onBlur(k), error: errors[k], hint: hints[k] })

  return (
    <div>
      <PageHeader title={isEdit ? 'Edit book' : 'Add book'} subtitle={isEdit ? `ISBN ${isbn}` : 'Register a new volume in the catalog'} action={<Button variant="quiet" onClick={() => navigate('/books')}>Back to books</Button>} />
      <DataState loading={loading} error={loadError}>
        <form ref={formRef} onSubmit={handleSubmit} className="obs-panel obs-book-form" noValidate>
          <div className="row g-2">
            <div className="col-md-4"><Field label="ISBN" name="isbn" inputMode="numeric" maxLength={LIMITS.isbnDigits} readOnly={isEdit} required {...f('isbn')} /></div>
            <div className="col-md-8"><Field label="Title" name="title" maxLength={LIMITS.textMax} required {...f('title')} /></div>
            <div className="col-md-6">
              <Field as="select" label="Publisher" name="publisherId" required {...f('publisherId')}>
                {publishers.map((p) => <option key={p.publisherId} value={p.publisherId}>{p.publisherName}</option>)}
              </Field>
            </div>
            <div className="col-md-3">
              <Field as="select" label="Category" name="category" required {...f('category')}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Field>
            </div>
            <div className="col-md-3"><Field label="Publication year" name="publicationYear" inputMode="numeric" maxLength={4} placeholder={`${LIMITS.yearMin}-${LIMITS.yearMax}`} {...f('publicationYear')} /></div>
            <div className="col-md-4"><Field label="Price" name="price" inputMode="decimal" required placeholder="0.00" {...f('price')} /></div>
            <div className="col-md-4"><Field label="Stock quantity" name="stockQuantity" inputMode="numeric" maxLength={6} required {...f('stockQuantity')} /></div>
            <div className="col-md-4"><Field label="Threshold" name="threshold" inputMode="numeric" maxLength={6} required {...f('threshold')} /></div>
          </div>
          <div className="obs-authors-block">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="obs-field__label">Authors</span>
              <Button size="sm" variant="secondary" onClick={() => { setForm((p) => ({ ...p, authors: [...p.authors, ''] })); setAuthorErrors((p) => [...p, '']) }}><Icon name="plus" size={14} /> Add author</Button>
            </div>
            <div className="d-flex flex-column gap-2">
              {form.authors.map((author, idx) => (
                <div key={idx} className="obs-author-row">
                  <Field aria-label={`Author ${idx + 1}`} maxLength={LIMITS.nameMax} value={author} onChange={onAuthor(idx)} onBlur={onAuthorBlur(idx)} error={authorErrors[idx] || ''} hint={hints[`author-${idx}`] || ''} placeholder="Author full name" />
                  {form.authors.length > 1 && (
                    <Button size="sm" variant="quiet" aria-label="Remove author" onClick={() => { setForm((p) => ({ ...p, authors: p.authors.filter((_, i) => i !== idx) })); setAuthorErrors((p) => p.filter((_, i) => i !== idx)) }}><Icon name="x" size={16} /></Button>
                  )}
                </div>
              ))}
            </div>
          </div>
          <BookCoverInput previewUrl={coverPreview} hasNewFile={Boolean(coverFile)} hasExisting={Boolean(existingCover)} error={coverError} onPick={handleCoverPick} onRemove={handleCoverRemove} />
          {submitError && <div className="obs-alert obs-alert--error" role="alert" aria-live="polite">{submitError}</div>}
          <div className="d-flex gap-2">
            <Button type="submit" variant="primary" loading={saving}>{isEdit ? 'Save changes' : 'Add book'}</Button>
            <Button variant="quiet" onClick={() => navigate('/books')}>Cancel</Button>
          </div>
        </form>
      </DataState>
    </div>
  )
}
