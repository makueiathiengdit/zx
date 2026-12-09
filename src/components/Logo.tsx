/* eslint-disable @next/next/no-img-element */

/** Text logo used until the approved logo is uploaded in Site Settings. */
export function Logo({ brandName, logoUrl }: { brandName: string; logoUrl?: string | null }) {
  if (logoUrl) return <img src={logoUrl} alt={brandName} className="logo-img" />
  const [first, ...rest] = brandName.split(' ')
  return (
    <span className="logo">
      <svg className="logo-mark" viewBox="0 0 40 40" aria-hidden="true">
        <rect width="40" height="40" rx="10" fill="#087BC4" />
        <path d="M10 12h13L10 28h13" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="m25 12 7 8-7 8" fill="none" stroke="#EAF2F8" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="logo-text">
        <strong>{first}</strong> {rest.join(' ')}
      </span>
    </span>
  )
}
