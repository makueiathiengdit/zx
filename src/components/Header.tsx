'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { localeLabels, locales, type Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'

import { Logo } from './Logo'

type Props = {
  locale: Locale
  nav: Dictionary['nav']
  quoteLabel: string
  brandName: string
  logoUrl?: string | null
}

export function Header({ locale, nav, quoteLabel, brandName, logoUrl }: Props) {
  const pathname = usePathname() || `/${locale}`
  // The menu remembers which page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname
  const setOpen = (value: boolean | ((v: boolean) => boolean)) => {
    const next = typeof value === 'function' ? value(open) : value
    setOpenOn(next ? pathname : null)
  }
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    // Lock page scroll behind the menu. On <html> only: iOS Safari honours it there, and hiding <body> overflow
    // too would make <body> its own scroller, detaching the sticky header and losing the scroll position.
    const root = document.documentElement
    root.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpenOn(null)
    window.addEventListener('keydown', onKey)
    return () => {
      root.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const items = [
    { href: '', label: nav.home },
    { href: '/products', label: nav.products },
    { href: '/oem-odm', label: nav.oem },
    { href: '/global-supply', label: nav.supply },
    { href: '/about', label: nav.about },
    { href: '/contact', label: nav.contact },
  ]

  const isActive = (href: string) => {
    const full = `/${locale}${href}`
    return href === '' ? pathname === full : pathname === full || pathname.startsWith(`${full}/`)
  }

  const switchTo = (target: string) => {
    const parts = pathname.split('/')
    parts[1] = target
    return parts.join('/') || `/${target}`
  }

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' is-open' : ''}`}>
      <a className="skip-link" href="#main">
        {nav.skip}
      </a>
      <div className="container header-inner">
        <Link href={`/${locale}`} className="brand" aria-label={brandName}>
          <Logo brandName={brandName} logoUrl={logoUrl} />
        </Link>

        <nav className="main-nav" aria-label="Main">
          <ul>
            {items.slice(1).map((item) => (
              <li key={item.href}>
                <Link
                  href={`/${locale}${item.href}`}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <div className="lang-switch" role="group" aria-label={nav.language}>
            {locales.map((code) => (
              <Link
                key={code}
                href={switchTo(code)}
                hrefLang={code}
                lang={code}
                aria-current={code === locale ? 'true' : undefined}
              >
                {code === 'zh' ? '中文' : code.toUpperCase()}
              </Link>
            ))}
          </div>
          <Link href={`/${locale}/contact#enquiry`} className="btn btn-primary btn-sm header-cta">
            {quoteLabel}
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? nav.close : nav.menu}</span>
            <span className="menu-icon" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      <div id="mobile-menu" className="mobile-menu" hidden={!open}>
        <nav aria-label="Mobile">
          <ul>
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={`/${locale}${item.href}`}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href={`/${locale}/contact#enquiry`} className="btn btn-primary btn-block">
            {quoteLabel}
          </Link>
          <div className="mobile-lang" aria-label={nav.language}>
            {locales.map((code) => (
              <Link key={code} href={switchTo(code)} hrefLang={code} lang={code} aria-current={code === locale ? 'true' : undefined}>
                {localeLabels[code]}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </header>
  )
}
