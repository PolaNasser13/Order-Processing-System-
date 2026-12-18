import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../shared/Button'
import { DataState } from '../shared/DataState'
import { Field } from '../shared/Field'
import { Icon } from '../shared/Icon'
import { PageHeader } from '../shared/PageHeader'
import { searchCustomers } from './api'

export function Customers() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [submitted, setSubmitted] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    searchCustomers(submitted)
      .then((list) => { if (active) { setRows(list); setError('') } })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [submitted, reloadTick])

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    setSubmitted(query)
  }

  return (
    <div>
      <PageHeader title="Customers" subtitle="Browse registered Client accounts and purchase history" motif="eratosthenes" />

      <form onSubmit={handleSubmit} className="obs-panel mb-4 d-flex flex-wrap gap-3 align-items-end">
        <div style={{ flex: '1 1 260px' }}>
          <Field label="Search customers" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, username, or e-mail" />
        </div>
        <Button type="submit" variant="primary"><Icon name="search" size={16} /> Search</Button>
      </form>

      <DataState
        loading={loading}
        error={error}
        empty={rows.length === 0}
        emptyTitle="No customers matched your search."
        onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}
      >
        <div className="obs-table-wrap">
          <table className="obs-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Username</th>
                <th scope="col">E-mail</th>
                <th scope="col">Phone</th>
                <th scope="col" className="num">Orders</th>
                <th scope="col" className="num">Action</th>
              </tr>
            </thead>
            <tbody className="stagger-rows">
              {rows.map((c) => (
                <tr key={c.userId}>
                  <td>{c.firstName} {c.lastName}</td>
                  <td className="font-mono-data">{c.username}</td>
                  <td>{c.email}</td>
                  <td className="font-mono-data">{c.phone}</td>
                  <td className="num">{c.orderCount}</td>
                  <td className="num">
                    <Button size="sm" variant="secondary" onClick={() => navigate(`/admin/customers/${c.userId}`)}>
                      View orders
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataState>
    </div>
  )
}
