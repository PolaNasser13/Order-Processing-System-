const PATHS = {
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-4.2-4.2" /></>,
  cart: <><circle cx="9" cy="19" r="1.5" /><circle cx="17" cy="19" r="1.5" /><path d="M3 4h2l2.4 10.5h10.8l1.8-7.5H7" /></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v16H6.5A2.5 2.5 0 0 0 4 21V5.5z" /><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H19" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 20a8 8 0 0 1 16 0" /></>,
  logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="M16 17l5-5-5-5" /><path d="M21 12H9" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  edit: <><path d="M14 4l6 6-10 10H4v-6L14 4z" /><path d="M12 6l6 6" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" /></>,
  orders: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6M9 12h6M9 16h4" /></>,
  reports: <><path d="M4 19h16" /><path d="M7 15v-5M12 15V7M17 15v-8" /></>,
  customers: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 19a6.5 6.5 0 0 1 13 0" /><circle cx="17" cy="9" r="2.5" /><path d="M16.5 14a5 5 0 0 1 5 5" /></>,
  publisher: <><path d="M3 20h18" /><path d="M5 20V8l7-4 7 4v12" /><path d="M9 20v-6h6v6" /></>,
  requests: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 10h8M8 14h5" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  trash: <><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="M7 7l1 13h8l1-13" /></>,
  chevron: <path d="M9 6l6 6-6 6" />,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  home: <><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></>,
  shield: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />,
  eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M3 3l18 18" /><path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" /><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1" /><path d="M6.2 6.2A17 17 0 0 0 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1" /></>,
  atom: <><circle cx="12" cy="12" r="2" /><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-35 12 12)" /><ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(35 12 12)" /></>,
  palette: <><path d="M12 3a9 9 0 0 0 0 18h1.5a2 2 0 0 0 1.4-3.4 2 2 0 0 1 1.4-3.4H18a3 3 0 0 0 3-3A8.5 8.5 0 0 0 12 3z" /><circle cx="8" cy="10" r="1" /><circle cx="11.5" cy="7.5" r="1" /><circle cx="15.5" cy="9" r="1" /><circle cx="7.5" cy="14" r="1" /></>,
  dome: <><path d="M4 20h16" /><path d="M6 20v-7a6 6 0 0 1 12 0v7" /><path d="M12 4v3" /><path d="M10.5 5.5h3" /><path d="M9 20v-4a3 3 0 0 1 6 0v4" /></>,
  column: <><path d="M5 4h14" /><path d="M5 20h14" /><path d="M7 7h10" /><path d="M7 17h10" /><path d="M9 7v10M12 7v10M15 7v10" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3.5 9h17M3.5 15h17" /></>,
}

export function BrandMark({ size = 28, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M14 2.5L15.1 5.4L18 6.5L15.1 7.6L14 10.5L12.9 7.6L10 6.5L12.9 5.4Z" />
      <path d="M14 13.5V23.5" />
      <path d="M14 13.5C11.8 12.1 8.5 11.7 4 12.4V22.4C8.5 21.7 11.8 22.1 14 23.5" />
      <path d="M14 13.5C16.2 12.1 19.5 11.7 24 12.4V22.4C19.5 21.7 16.2 22.1 14 23.5" />
    </svg>
  )
}

export function Icon({ name, size = 18, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {PATHS[name] || null}
    </svg>
  )
}
