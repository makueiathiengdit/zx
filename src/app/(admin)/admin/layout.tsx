import type { Metadata } from 'next'

import './admin.css'

export const metadata: Metadata = {
  title: { default: 'Admin · ZX Global Technology', template: '%s · Admin' },
  robots: { index: false, follow: false },
  icons: { icon: '/icon.png', apple: '/apple-icon.png' },
}

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="admin">{children}</body>
    </html>
  )
}
