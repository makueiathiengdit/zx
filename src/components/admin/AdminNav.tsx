'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const groups = [
  {
    title: null,
    items: [
      { href: '/admin', label: 'Dashboard' },
      { href: '/admin/enquiries', label: 'Enquiries', badge: true },
    ],
  },
  {
    title: 'Catalogue',
    items: [
      { href: '/admin/products', label: 'Products' },
      { href: '/admin/categories', label: 'Categories' },
    ],
  },
  {
    title: 'Content',
    items: [
      { href: '/admin/credentials', label: 'Credentials' },
      { href: '/admin/media', label: 'Images' },
      { href: '/admin/documents', label: 'Documents' },
    ],
  },
  {
    title: 'System',
    items: [
      { href: '/admin/settings', label: 'Site settings' },
      { href: '/admin/users', label: 'Users' },
    ],
  },
]

export function AdminNav({ newEnquiries }: { newEnquiries: number }) {
  const path = usePathname()
  const active = (href: string) => (href === '/admin' ? path === '/admin' : path === href || path.startsWith(`${href}/`))
  return (
    <nav className="sidebar-nav" aria-label="Admin">
      {groups.map((g, i) => (
        <div key={i}>
          {g.title && <p className="sidebar-title">{g.title}</p>}
          <ul>
            {g.items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={active(item.href) ? 'page' : undefined}>
                  {item.label}
                  {'badge' in item && item.badge && newEnquiries > 0 && <span className="badge">{newEnquiries}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
