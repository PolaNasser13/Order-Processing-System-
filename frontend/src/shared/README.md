# Inkwell Shared Component Library

Import tokens in `main.jsx` via `shared/theme.css` and `shared/motion.css`. All components are generic and work with any theme (`day`, `night`) or `data-category` (`science`, `art`, `religion`, `history`, `geography`).

## API Helper (`shared/api.js`)
- `api(url, body?)` — `GET` when `body` is omitted, JSON `POST` when provided. Throws `Error(message)` if `success === false`, otherwise returns `data`.
  Example: `const books = await api('/api/books/list.php')`

## UI (`shared/ui/`)
- `Button`: `{ children, variant='primary'|'ink'|'paper'|'ghost'|'danger', size='sm'|'md'|'lg', loading, disabled, cursorLabel }` -> `<Button variant="primary">Checkout</Button>`
- `IconButton`: `{ icon, label, variant='outline'|'accent'|'ghost', size='sm'|'md'|'lg' }` -> `<IconButton label="Close" icon={<svg />} onClick={close} />`
- `Input`: `{ label, error, hint, ...inputProps }` -> `<Input label="Email" value={email} onChange={...} error={err} />`
- `Select`: `{ label, options, error, ...selectProps }` -> `<Select label="Category" options={['Science', 'Art']} />`
- `Textarea`: `{ label, error, ruled, rows, ...props }` -> `<Textarea label="Address" ruled rows={3} />`
- `Checkbox`: `{ label, checked, onChange, disabled }` -> `<Checkbox label="Confirm order" checked={ok} onChange={...} />`
- `Badge`: `{ children, tone='lime'|'vermilion'|'cobalt'|'gold'|'rose'|'ink'|'paper'|'paid', stamp }` -> `<Badge tone="paid">PAID</Badge>`
- `Card`: `{ children, variant='plate'|'ledger'|'receipt'|'credit', category, flippable, backContent, crumpled }` -> `<Card variant="receipt">...</Card>`
- `Modal`: `{ open, onClose, title, children, footer }` -> `<Modal open={isOpen} onClose={close} title="Details">...</Modal>`
- `Drawer`: `{ open, onClose, title, side='right'|'left', children, footer }` -> `<Drawer open={open} onClose={close} title="Cart">...</Drawer>`
- `Toast`: `{ message, tone='info'|'success'|'error', onClose }` -> `<Toast message="Saved" tone="success" />`
- `Skeleton`: `{ variant='book'|'line'|'spine' }` -> `<Skeleton variant="book" />`
- `Spinner`: `{ size='sm'|'md'|'lg', label }` -> `<Spinner size="md" />`
- `EmptyState`: `{ title, description, action }` -> `<EmptyState title="Empty cart" action={<Button>Browse</Button>} />`
- `QuantityStepper`: `{ value, min, max, onChange, label }` -> `<QuantityStepper value={qty} onChange={setQty} />`
- `PriceTag`: `{ amount, compareAt, currency='$', size='sm'|'md'|'lg', animate }` -> `<PriceTag amount={24.5} />`
- `Tabs`: `{ items, activeId, onChange }` -> `<Tabs items={[{ id: 'all', label: 'All' }]} activeId={tab} onChange={setTab} />`
- `Pagination`: `{ page, totalPages, onChange }` -> `<Pagination page={page} totalPages={5} onChange={setPage} />`
- `SectionHeading`: `{ folio, title, subtitle, scribble, align='left'|'center' }` -> `<SectionHeading folio="01" title="Catalog" scribble />`

## Effects (`shared/fx/`)
- `Cursor`: global fine-pointer ink cursor (`<Cursor />`)
- `Marquee`: `{ items, reverse, speed, skewOnScroll }` -> `<Marquee items={['Science', 'Art']} />`
- `Reveal`: `{ children, variant='rise'|'wipe'|'tilt'|'stamp', delay, highlightWords }` -> `<Reveal variant="wipe">...</Reveal>`
- `SplitText`: `{ children, as='h1', interactive, scroll }` -> `<SplitText interactive>Inkwell</SplitText>`
- `Magnetic`: `{ children, strength }` -> `<Magnetic><Button>Go</Button></Magnetic>`
- `Tilt`: `{ children, maxDeg }` -> `<Tilt><Card>...</Card></Tilt>`
- `Counter`: `{ to, decimals, prefix, suffix, duration }` -> `<Counter to={420} suffix="+" />`
- `Grain`: `{ opacity }` -> `<Grain />`
- `Parallax`: `{ children, speed }` -> `<Parallax speed={1.2}>...</Parallax>`
- `Spotlight`: `{ children, revealLayer }` -> `<Spotlight revealLayer={...}>...</Spotlight>`
- `RotatingBadge`: `{ text, size, tone }` -> `<RotatingBadge />`
- `Confetti`: `{ active }` -> `<Confetti active={ordered} />`
- `FlyToCart` + `triggerFlyToCart(el, color)` (from `shared/motion.js`): `<FlyToCart />` mounted once in `App`

## Books (`shared/book/`)
- `BookCover`: `{ title, author, category, isbn, size='sm'|'md'|'lg' }` -> `<BookCover title="Optics" author="Ibn al-Haytham" category="Science" />`
- `Book3D`: `{ title, author, category, isbn, size, openOnHover }` -> `<Book3D title="Optics" author="Ibn al-Haytham" category="Science" />`
- `BookSpine`: `{ title, author, category, price, callNumber, onClick }` -> `<BookSpine title="Optics" author="Ibn al-Haytham" price={28} />`

## Hooks (`shared/hooks/`)
- `useInView(options)`, `useMagnetic(strength)`, `useTilt(maxDeg)`, `useCountUp(target, active, duration)`, `useReducedMotion()`, `useMediaFine()`.
