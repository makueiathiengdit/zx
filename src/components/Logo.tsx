/* eslint-disable @next/next/no-img-element */

/** Company logo. A logo uploaded in Site Settings overrides the bundled one. */
export function Logo({ brandName, logoUrl }: { brandName: string; logoUrl?: string | null }) {
  return (
    <span className="logo-badge">
      <img src={logoUrl || '/zx-logo.webp'} alt={brandName} className="logo-img" width={720} height={278} />
    </span>
  )
}
