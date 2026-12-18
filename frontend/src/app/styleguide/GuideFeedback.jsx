import { useState } from 'react'
import { Badge } from '../../shared/ui/Badge'
import { Button } from '../../shared/ui/Button'
import { Card } from '../../shared/ui/Card'
import { Modal } from '../../shared/ui/Modal'
import { Drawer } from '../../shared/ui/Drawer'
import { Toast } from '../../shared/ui/Toast'
import { Skeleton } from '../../shared/ui/Skeleton'
import { Spinner } from '../../shared/ui/Spinner'
import { EmptyState } from '../../shared/ui/EmptyState'
import { SectionHeading } from '../../shared/ui/SectionHeading'

export function GuideFeedback() {
  const [modalOpen, setModalOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [crumpled, setCrumpled] = useState(false)

  return (
    <section className="sg-band" data-theme="night">
      <SectionHeading folio="SPECIMEN 03 / CARDS, BADGES & OVERLAYS" title="Feedback & Tactile Surfaces" align="center" />

      <div className="sg-row">
        {['lime', 'vermilion', 'cobalt', 'gold', 'rose', 'ink', 'paper'].map((tone) => (
          <Badge key={tone} tone={tone}>{tone}</Badge>
        ))}
        <Badge tone="paid" stamp>PAID</Badge>
      </div>

      <div className="sg-grid-3">
        <Card variant="plate">
          <h4>Plate Card</h4>
          <p>Hard brutal shadow and border lift on hover.</p>
        </Card>

        <Card variant="receipt">
          <h4>RECEIPT #4092</h4>
          <p>Optics of the Night Sky — $34.00</p>
          <Badge tone="paid">PAID</Badge>
        </Card>

        <Card
          variant="credit"
          flippable
          backContent={<div><p className="font-mono-meta">CVC: 804 • EXP: 09/29</p><p>Click to flip back</p></div>}
        >
          <span className="font-mono-meta">PRESS CARD / CLICK TO FLIP</span>
          <h4>**** **** **** 4092</h4>
        </Card>

        <Card variant="ledger" crumpled={crumpled}>
          <h4>Crumple Removal</h4>
          <p>Test order-item removal drop.</p>
          <Button size="sm" variant="danger" onClick={() => setCrumpled((c) => !c)}>
            {crumpled ? 'Restore' : 'Crumple'}
          </Button>
        </Card>

        <div className="sg-toasts">
          <Toast message="Order sealed & confirmed" tone="success" />
          <Toast message="Insufficient stock quantity" tone="error" />
          <Toast message="Press run queued" tone="info" />
        </div>

        <div className="sg-loaders">
          <Skeleton variant="book" />
          <div className="sg-loaders__col">
            <Skeleton variant="line" />
            <Skeleton variant="spine" />
            <div className="sg-row">
              <Spinner size="sm" />
              <Spinner size="md" />
              <Spinner size="lg" />
            </div>
          </div>
        </div>
      </div>

      <div className="sg-row">
        <Button variant="primary" onClick={() => setModalOpen(true)}>Open Modal</Button>
        <Button variant="ink" onClick={() => setDrawerOpen(true)}>Open Drawer</Button>
      </div>

      <EmptyState title="Empty Reading Room" description="Reusable empty shelf state ready for Cart and Orders." action={<Button variant="primary">Browse Books</Button>} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Editorial Modal" footer={<Button onClick={() => setModalOpen(false)}>Close</Button>}>
        <p>Press Escape or click outside to close this folio modal.</p>
      </Modal>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Cart Drawer">
        <Card variant="plate">Staggered item 01</Card>
        <Card variant="plate">Staggered item 02</Card>
        <Card variant="plate">Staggered item 03</Card>
      </Drawer>
    </section>
  )
}
