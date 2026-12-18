import { useState } from 'react'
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

  return (
    <div>
      <PageHeader title="Reports" subtitle="Five operational reports over catalog, sales, and replenishment" motif="prism" />

      <div className="obs-report-tabs" role="tablist" aria-label="System reports">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`obs-report-tab ${tab === t.id ? 'is-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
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
