import { useState } from 'react'
import { Button } from '../../shared/ui/Button'
import { IconButton } from '../../shared/ui/IconButton'
import { Input } from '../../shared/ui/Input'
import { Select } from '../../shared/ui/Select'
import { Textarea } from '../../shared/ui/Textarea'
import { Checkbox } from '../../shared/ui/Checkbox'
import { QuantityStepper } from '../../shared/ui/QuantityStepper'
import { PriceTag } from '../../shared/ui/PriceTag'
import { Tabs } from '../../shared/ui/Tabs'
import { Pagination } from '../../shared/ui/Pagination'
import { SectionHeading } from '../../shared/ui/SectionHeading'

const PLUS_ICON = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="2.4" />
  </svg>
)

export function GuideInputs() {
  const [text, setText] = useState('')
  const [agree, setAgree] = useState(true)
  const [qty, setQty] = useState(2)
  const [tab, setTab] = useState('all')
  const [page, setPage] = useState(2)

  return (
    <section className="sg-band" data-theme="day">
      <SectionHeading folio="SPECIMEN 02 / BUTTONS & FORMS" title="Controls & Inputs" />
      <div className="sg-row">
        <Button variant="primary">Primary</Button>
        <Button variant="ink">Ink</Button>
        <Button variant="paper">Paper</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button loading>Loading</Button>
        <Button disabled>Disabled</Button>
      </div>

      <div className="sg-row">
        <IconButton label="Add outline" icon={PLUS_ICON} size="sm" />
        <IconButton label="Add accent" variant="accent" icon={PLUS_ICON} />
        <IconButton label="Add ghost" variant="ghost" icon={PLUS_ICON} size="lg" />
        <IconButton label="Disabled action" icon={PLUS_ICON} disabled />
        <QuantityStepper value={qty} onChange={setQty} />
        <PriceTag amount={28.5} size="sm" />
        <PriceTag amount={42} compareAt={54} size="md" />
        <PriceTag amount={36} size="lg" />
      </div>

      <div className="sg-grid-3">
        <Input label="Standard Field" placeholder="Type title..." value={text} onChange={(e) => setText(e.target.value)} hint="Prepared search query" />
        <Input label="Invalid Field" defaultValue="bad@" error="Invalid ISBN or email" />
        <Select label="Category Select" options={['Science', 'Art', 'Religion', 'History', 'Geography']} />
        <Select label="Select Error" options={['Choose publisher']} error="Publisher required" />
        <Textarea label="Ruled Shipping Note" ruled placeholder="Leave at gate..." />
        <Textarea label="Textarea Error" error="Address is too short" rows={3} />
      </div>

      <div className="sg-row">
        <Checkbox label="Checked confirmation" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <Checkbox label="Unchecked state" checked={false} onChange={() => {}} />
        <Checkbox label="Disabled state" checked disabled onChange={() => {}} />
      </div>

      <div className="sg-row sg-row--between">
        <Tabs
          items={[{ id: 'all', label: 'All', count: 15 }, { id: 'sci', label: 'Science', count: 3 }, { id: 'art', label: 'Art', count: 3 }]}
          activeId={tab}
          onChange={setTab}
        />
        <Pagination page={page} totalPages={5} onChange={setPage} />
      </div>
    </section>
  )
}
