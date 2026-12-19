import { useRef } from 'react'
import { Button } from '../shared/Button'
import { Icon } from '../shared/Icon'

export function BookCoverInput({ previewUrl, hasNewFile, hasExisting, error, onPick, onRemove }) {
  const inputRef = useRef(null)

  const handleChange = (e) => {
    const file = e.target.files?.[0]
    if (file) onPick(file)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="obs-cover-field">
      <label htmlFor="book-cover-input" className="obs-field__label">Cover image</label>
      <div className="obs-cover-picker">
        <div className="obs-cover-picker__thumb" aria-hidden="true">
          {previewUrl ? (
            <img src={previewUrl} alt="" className="obs-cover-picker__img" />
          ) : (
            <Icon name="book" size={22} />
          )}
        </div>
        <div className="obs-cover-picker__controls">
          <input
            ref={inputRef}
            id="book-cover-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="obs-cover-picker__input"
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? 'book-cover-err' : 'book-cover-hint'}
            onChange={handleChange}
          />
          <div id="book-cover-hint" className="obs-field__hint">
            Optional front cover (JPEG, PNG, or WebP, max 2 MB).
          </div>
          {error && (
            <div id="book-cover-err" className="obs-field__error" aria-live="polite">
              {error}
            </div>
          )}
          {(hasNewFile || (!hasExisting && previewUrl)) && (
            <div>
              <Button size="sm" variant="quiet" onClick={onRemove}>
                <Icon name="x" size={14} /> Remove
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
