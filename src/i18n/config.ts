/**
 * Site languages. English is the default.
 *
 * To add Arabic or French later:
 *   1. add the code to `locales` (Arabic is already marked right-to-left in `rtlLocales`),
 *   2. add a dictionary file in ./dictionaries and register it in ./dictionaries/index.ts,
 *   3. the CMS picks up the new language automatically from `cmsLocales`.
 */
export const locales = ['en', 'zh'] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'en'

export const rtlLocales: string[] = ['ar']

export const localeLabels: Record<string, string> = {
  en: 'English',
  zh: '中文',
  ar: 'العربية',
  fr: 'Français',
}

/** Language tags used for <html lang> and hreflang. */
export const localeTags: Record<string, string> = {
  en: 'en',
  zh: 'zh-CN',
  ar: 'ar',
  fr: 'fr',
}

export const cmsLocales = locales.map((code) => ({
  code,
  label: localeLabels[code],
  rtl: rtlLocales.includes(code),
  ...(code === defaultLocale ? {} : { fallbackLocale: defaultLocale }),
}))

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (locales as readonly string[]).includes(value)
}

export function dirFor(locale: string): 'rtl' | 'ltr' {
  return rtlLocales.includes(locale) ? 'rtl' : 'ltr'
}
