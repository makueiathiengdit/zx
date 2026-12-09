import type { IconName } from '@/lib/icons'

const paths: Record<IconName, React.ReactNode> = {
  sourcing: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4.2-4.2M8.5 11h5M11 8.5v5" />
    </>
  ),
  quality: (
    <>
      <path d="M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6L12 3Z" />
      <path d="m8.8 12 2.2 2.2 4.4-4.6" />
    </>
  ),
  branding: (
    <>
      <path d="M3.5 12.6V4.5a1 1 0 0 1 1-1h8.1l8 8a1.5 1.5 0 0 1 0 2.1l-6.9 6.9a1.5 1.5 0 0 1-2.1 0l-8.1-7.9Z" />
      <circle cx="8.3" cy="8.3" r="1.6" />
    </>
  ),
  shipping: (
    <>
      <path d="M2.5 16.5h19M4 16.5 3 11h18l-1.5 5.5" />
      <path d="M6 11V7.5h5V11M11 11V5.5h5V11" />
      <path d="M2.5 20c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1" />
    </>
  ),
  factory: (
    <>
      <path d="M3 20.5V10l5 3V10l5 3V10l5 3V4.5h3v16H3Z" />
      <path d="M7 17h2M11.5 17h2M16 17h2" />
    </>
  ),
  network: (
    <>
      <circle cx="12" cy="5" r="2" />
      <circle cx="5" cy="18" r="2" />
      <circle cx="19" cy="18" r="2" />
      <circle cx="12" cy="13" r="2" />
      <path d="M12 7v4M10.5 14.3 6.5 16.8M13.5 14.3l4 2.5" />
    </>
  ),
  contact: (
    <>
      <path d="M4 5.5h16a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-9l-4.5 3.5v-3.5H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1Z" />
      <path d="M7.5 10h9M7.5 13h5.5" />
    </>
  ),
  documents: (
    <>
      <path d="M14 3H6.5a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V7.5L14 3Z" />
      <path d="M14 3v4.5h4.5M8.5 12h7M8.5 15.5h7M8.5 8.5h3" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.3 2.7 2.7L16.2 9.5" />
    </>
  ),
  sample: (
    <>
      <path d="M9 3h6M10 3v6.2L4.8 18.4A1.7 1.7 0 0 0 6.3 21h11.4a1.7 1.7 0 0 0 1.5-2.6L14 9.2V3" />
      <path d="M7.5 15h9" />
    </>
  ),
  support: (
    <>
      <path d="M4 13.5V12a8 8 0 0 1 16 0v1.5" />
      <rect x="3" y="13" width="4" height="6" rx="1.2" />
      <rect x="17" y="13" width="4" height="6" rx="1.2" />
      <path d="M19 19c0 1.4-1.5 2-3.5 2H13" />
    </>
  ),
  air: (
    <path d="M21 15.5v-2l-8-5V4a1.5 1.5 0 0 0-3 0v4.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-4.5l8 2Z" />
  ),
  sea: (
    <>
      <path d="M4 14.5 3 10h18l-2 4.5M12 10V4.5M12 4.5l5 3.5h-5" />
      <path d="M2.5 18.5c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1" />
    </>
  ),
  courier: (
    <>
      <path d="M2.5 6.5h11v10h-11zM13.5 10h4l3.5 3.5v3h-7.5" />
      <circle cx="6.5" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </>
  ),
  terms: (
    <>
      <rect x="4" y="3.5" width="16" height="17" rx="1.5" />
      <path d="M8 8h8M8 11.5h8M8 15h4.5" />
    </>
  ),
  customs: (
    <>
      <rect x="3" y="7" width="18" height="12" rx="1.5" />
      <path d="M8 7V5.5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1V7M3 12h18M10.5 12v2h3v-2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 19.5c.6-3.3 3-5.2 6-5.2s5.4 1.9 6 5.2" />
      <path d="M15.5 4.9a3.2 3.2 0 0 1 0 6.2M17.5 14.6c1.8.6 3 2.4 3.5 4.9" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  layers: (
    <>
      <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" />
      <path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" />
    </>
  ),
  package: (
    <>
      <path d="m12 2.8 8.5 4.6v9.2L12 21.2l-8.5-4.6V7.4L12 2.8Z" />
      <path d="M3.5 7.4 12 12l8.5-4.6M12 12v9.2M7.8 5.1l8.5 4.6" />
    </>
  ),
  wifi: (
    <>
      <rect x="5" y="9" width="14" height="11" rx="2.5" />
      <path d="M8.5 5.8a5 5 0 0 1 7 0M6.3 3.5a8.2 8.2 0 0 1 11.4 0" />
      <path d="M9 15h6M12 12.5v.01" />
    </>
  ),
  phone: (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.2" />
      <path d="M10.5 5h3M11 18.5h2" />
    </>
  ),
  router: (
    <>
      <rect x="2.5" y="13" width="19" height="6" rx="1.5" />
      <path d="M6 16h.01M9 16h.01M7 13l-2-8M17 13l2-8M10 9.5a3 3 0 0 1 4 0M8.3 7.4a5.5 5.5 0 0 1 7.4 0" />
    </>
  ),
  gps: (
    <>
      <path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  cable: (
    <>
      <path d="M8 3v3M12 3v3M6.5 6h7v4a3.5 3.5 0 0 1-7 0V6ZM10 13.5V16a4 4 0 0 0 4 4h0a4 4 0 0 0 4-4V8" />
      <path d="M16 5h4v3h-4z" />
    </>
  ),
  power: (
    <>
      <rect x="3" y="7" width="15.5" height="10" rx="2" />
      <path d="M21 10.5v3M11.5 9 9 12.5h3l-2.5 3.5" />
    </>
  ),
  audio: (
    <>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <path d="M4 14a2 2 0 0 1 2-2h1v7H6a2 2 0 0 1-2-2v-3ZM20 14a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2v-3Z" />
    </>
  ),
  watch: (
    <>
      <rect x="6" y="6.5" width="12" height="11" rx="3" />
      <path d="M8.5 6.5 9.3 3h5.4l.8 3.5M8.5 17.5l.8 3.5h5.4l.8-3.5M12 9.5V12l1.8 1.2" />
    </>
  ),
  iot: (
    <>
      <rect x="7" y="7" width="10" height="10" rx="1.5" />
      <path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />
      <circle cx="12" cy="12" r="1.6" />
    </>
  ),
  accessories: (
    <>
      <rect x="7" y="2.5" width="10" height="16" rx="2" />
      <path d="M4.5 21.5h15M9.5 18.5l-1.5 3M14.5 18.5l1.5 3" />
    </>
  ),
  pos: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2" />
      <rect x="7.5" y="5" width="9" height="5.5" rx=".8" />
      <path d="M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 16.5h.01M12 16.5h.01M16 16.5h.01" />
    </>
  ),
  computer: (
    <>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M8.5 20h7M12 16v4" />
    </>
  ),
  antenna: (
    <>
      <path d="M12 9v12M8 21h8M9.5 9h5l-2.5-6-2.5 6Z" />
      <path d="M6 6.5a7.5 7.5 0 0 0 0 9M18 6.5a7.5 7.5 0 0 1 0 9" />
    </>
  ),
}

export function Icon({
  name,
  size = 24,
  className,
}: {
  name?: string | null
  size?: number
  className?: string
}) {
  const content = (name && paths[name as IconName]) || paths.check
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {content}
    </svg>
  )
}
