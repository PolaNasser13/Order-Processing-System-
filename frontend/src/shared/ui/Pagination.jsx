import './Pagination.css'

export function Pagination({
  page = 1,
  totalPages = 1,
  onChange,
  className = '',
}) {
  const prevDisabled = page <= 1
  const nextDisabled = page >= totalPages

  return (
    <nav aria-label="Pagination" className={`ink-pager ${className}`.trim()}>
      <button
        type="button"
        className="ink-pager__btn font-mono-meta"
        disabled={prevDisabled}
        onClick={() => onChange?.(page - 1)}
      >
        Prev
      </button>
      <span className="ink-pager__folio font-mono-meta">
        {String(page).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
      </span>
      <button
        type="button"
        className="ink-pager__btn font-mono-meta"
        disabled={nextDisabled}
        onClick={() => onChange?.(page + 1)}
      >
        Next
      </button>
    </nav>
  )
}
