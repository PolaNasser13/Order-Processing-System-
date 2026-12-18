import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { Field } from '../shared/Field'
import { Icon } from '../shared/Icon'
import { PageHeader } from '../shared/PageHeader'
import { useToast } from '../shared/Toast'
import { getBookByIsbn, listPublishers, saveBook } from './api'
import { CATEGORIES } from './mocks'
import './BookForm.css'

const EMPTY = { isbn: '', title: '', publisherId: '', publicationYear: '', price: '', category: 'Science', stockQuantity: '0', threshold: '5', authors: [''] }

export function BookForm() {
  const { isbn } = useParams()
  const isEdit = Boolean(isbn)
  const navigate = useNavigate()
  const { showToast } = useToast()

  const [form, setForm] = useState(EMPTY)
  const [publishers, setPublishers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([listPublishers(), isEdit ? getBookByIsbn(isbn) : Promise.resolve(null)])
      .then(([pubs, book]) => {
        if (!active) return
        setPublishers(pubs)
        if (book) {
          setForm({
            isbn: book.isbn,
            title: book.title,
            publisherId: String(book.publisherId),
            publicationYear: book.publicationYear ? String(book.publicationYear) : '',
            price: String(book.price),
            category: book.category,
            stockQuantity: String(book.stockQuantity),
            threshold: String(book.threshold),
            authors: book.authors?.length ? book.authors : [''],
          })
        } else if (pubs[0]) {
          setForm((prev) => ({ ...prev, publisherId: String(pubs[0].publisherId) }))
        }
      })
      .catch((err) => { if (active) setLoadError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [isbn, isEdit])

  const setField = (k) => (e) => setForm((prev) => ({ ...prev, [k]: e.target.value }))
  const setAuthor = (idx, val) => setForm((prev) => ({
    ...prev,
    authors: prev.authors.map((a, i) => (i === idx ? val : a)),
  }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')
    const cleanAuthors = form.authors.map((a) => a.trim()).filter(Boolean)
    if (!form.isbn.trim() || !form.title.trim() || !form.publisherId || cleanAuthors.length === 0) {
      setSubmitError('ISBN, title, publisher, and at least one author are required.')
      return
    }
    setSaving(true)
    try {
      await saveBook({ ...form, authors: cleanAuthors }, isEdit)
      showToast(isEdit ? 'Book updated.' : 'Book added.')
      navigate('/books')
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Edit book' : 'Add book'}
        subtitle={isEdit ? `ISBN ${isbn}` : 'Register a new volume in the catalog'}
        motif="pythagoras"
        action={<Button variant="quiet" onClick={() => navigate('/books')}>Back to books</Button>}
      />
      <DataState loading={loading} error={loadError}>
        <form onSubmit={handleSubmit} className="obs-panel obs-book-form" noValidate>
          <div className="row g-3">
            <div className="col-md-4"><Field label="ISBN" maxLength={20} readOnly={isEdit} required value={form.isbn} onChange={setField('isbn')} /></div>
            <div className="col-md-8"><Field label="Title" maxLength={200} required value={form.title} onChange={setField('title')} /></div>
            <div className="col-md-6">
              <Field as="select" label="Publisher" required value={form.publisherId} onChange={setField('publisherId')}>
                {publishers.map((p) => <option key={p.publisherId} value={p.publisherId}>{p.publisherName}</option>)}
              </Field>
            </div>
            <div className="col-md-3">
              <Field as="select" label="Category" required value={form.category} onChange={setField('category')}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Field>
            </div>
            <div className="col-md-3"><Field label="Publication year" type="number" value={form.publicationYear} onChange={setField('publicationYear')} /></div>
            <div className="col-md-4"><Field label="Price" type="number" step="0.01" required value={form.price} onChange={setField('price')} /></div>
            <div className="col-md-4"><Field label="Stock quantity" type="number" required value={form.stockQuantity} onChange={setField('stockQuantity')} /></div>
            <div className="col-md-4"><Field label="Threshold" type="number" min={0} required value={form.threshold} onChange={setField('threshold')} /></div>
          </div>

          <div className="obs-authors-block">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="obs-field__label">Authors</span>
              <Button size="sm" variant="secondary" onClick={() => setForm((p) => ({ ...p, authors: [...p.authors, ''] }))}>
                <Icon name="plus" size={14} /> Add author
              </Button>
            </div>
            <div className="d-flex flex-column gap-2">
              {form.authors.map((author, idx) => (
                <div key={idx} className="obs-author-row">
                  <Field aria-label={`Author ${idx + 1}`} value={author} onChange={(e) => setAuthor(idx, e.target.value)} placeholder="Author full name" />
                  {form.authors.length > 1 && (
                    <Button size="sm" variant="quiet" aria-label="Remove author" onClick={() => setForm((p) => ({ ...p, authors: p.authors.filter((_, i) => i !== idx) }))}>
                      <Icon name="x" size={16} />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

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
