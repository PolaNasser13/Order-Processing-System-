import { useEffect, useRef, useState } from 'react'
import { PageHeader } from '../shared/PageHeader'
import { BookOrdersReport } from './reports/BookOrdersReport'
import { PendingOrdersReport } from './reports/PendingOrdersReport'
import { SalesReport } from './reports/SalesReport'
import { TopBooksReport } from './reports/TopBooksReport'
import { TopCustomersReport } from './reports/TopCustomersReport'
import './Reports.css'

const TABS = [
  { id: 'sales', label: 'Sales by date' },
  { id: 'customers', label: 'Top 5 customers' },
  { id: 'books', label: 'Top 3 books' },
  { id: 'orders', label: 'Book publisher orders' },
  { id: 'pending', label: 'Pending orders' },
]

export function Reports() {
  const [tab, setTab] = useState('sales')
  const [line, setLine] = useState({ x: 0, y: 0, w: 0 })
  const barRef = useRef(null)
  const btnRefs = useRef({})

  useEffect(() => {
    const syncLine = () => {
      const btn = btnRefs.current[tab]
      if (!btn || !barRef.current) return
      setLine({ x: btn.offsetLeft, y: btn.offsetTop + btn.offsetHeight - 2, w: btn.offsetWidth })
    }
    syncLine()
    window.addEventListener('resize', syncLine)
    return () => window.removeEventListener('resize', syncLine)
  }, [tab])

  return (
    <div>
      <PageHeader title="Reports" subtitle="Five operational reports over catalog, sales, and replenishment" motif="prism" />

      <div ref={barRef} className="obs-report-tabs" role="tablist" aria-label="System reports">
        {TABS.map((t) => (
          <button
            key={t.id}
            ref={(el) => { btnRefs.current[t.id] = el }}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`obs-report-tab ${tab === t.id ? 'is-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
        <span className="obs-report-underline" aria-hidden="true" style={{ transform: `translate(${line.x}px, ${line.y}px) scaleX(${line.w})` }} />
      </div>

      <div className="mt-4">
        {tab === 'sales' && <SalesReport />}
        {tab === 'customers' && <TopCustomersReport />}
        {tab === 'books' && <TopBooksReport />}
        {tab === 'orders' && <BookOrdersReport />}
        {tab === 'pending' && <PendingOrdersReport />}
      </div>
    </div>
  )
}
