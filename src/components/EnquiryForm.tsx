'use client'

import Link from 'next/link'
import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { useActionState, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'

import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/dictionaries'
import { submitEnquiry, type EnquiryState } from '@/lib/enquiry'

export type EnquiryPrefill = {
  category?: string
  product?: string
  model?: string
}

type Props = {
  locale: Locale
  t: Dictionary['form']
  categories: { slug: string; title: string }[]
  prefill?: EnquiryPrefill
  turnstileSiteKey?: string
}

const initial: EnquiryState = { status: 'idle' }
const noopSubscribe = () => () => {}

/** Which step each field lives on (0 contact, 1 requirement, 2 delivery & submit). */
const FIELD_STEP: Record<string, number> = {
  company: 0,
  country: 0,
  name: 0,
  email: 0,
  phone: 0,
  category: 1,
  product: 1,
  model: 1,
  quantity: 1,
  specifications: 1,
  branding: 1,
  attachment: 1,
  destination: 2,
  incoterm: 2,
  delivery: 2,
  consent: 2,
  captcha: 2,
}
const LAST = 2

type Summary = [label: string, value: string, step: number][]

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

const controlsIn = (root: HTMLFormElement | HTMLFieldSetElement) =>
  Array.from(root.elements).filter(
    (el): el is FormControl =>
      (el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement) && el.willValidate,
  )

declare global {
  interface Window {
    turnstile?: { render: (el: HTMLElement, opts: { sitekey: string }) => string }
  }
}

export function EnquiryForm({ locale, t, categories, prefill: prefillProp, turnstileSiteKey }: Props) {
  const [state, action, pending] = useActionState(submitEnquiry, initial)
  // Pre-fill from links such as /contact?product=…&model=…&category=… (read in the browser only).
  const search = useSyncExternalStore(
    noopSubscribe,
    () => window.location.search,
    () => '',
  )
  const urlPrefill = useMemo<EnquiryPrefill | null>(() => {
    const q = new URLSearchParams(search)
    const p: EnquiryPrefill = {
      category: q.get('category')?.slice(0, 120) || undefined,
      product: q.get('product')?.slice(0, 200) || undefined,
      model: q.get('model')?.slice(0, 120) || undefined,
    }
    return p.category || p.product || p.model ? p : null
  }, [search])
  const prefill = urlPrefill ?? prefillProp
  const pathname = usePathname()
  const startedRef = useRef<HTMLInputElement>(null)
  const statusRef = useRef<HTMLDivElement>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const stepHeadRef = useRef<HTMLDivElement>(null)
  const turnstileRef = useRef<HTMLDivElement>(null)
  const reportRef = useRef<FormControl | null>(null)

  // Multi-step only with JavaScript; without it the form is one long page (server renders that version).
  const js = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )

  // After a failed submission, open the step holding the first problem; otherwise the step the visitor chose.
  const errorStep = useMemo(() => {
    if (state.status !== 'error') return 0
    const steps = Object.keys(state.errors || {}).map((k) => FIELD_STEP[k] ?? LAST)
    return steps.length ? Math.min(...steps) : LAST
  }, [state])
  const [nav, setNav] = useState<{ sid?: number; step: number; summary: Summary; moved: boolean }>({
    step: 0,
    summary: [],
    moved: false,
  })
  const step = nav.sid === state.submissionId ? nav.step : errorStep

  // Record when the form became usable (bots submit within milliseconds).
  useEffect(() => {
    if (startedRef.current) startedRef.current.value = String(Date.now())
  }, [state.submissionId, urlPrefill])

  useEffect(() => {
    if (state.status !== 'idle') statusRef.current?.focus()
  }, [state])

  // When the visitor changes step: bring the step into view and move focus to its heading (screen readers).
  useEffect(() => {
    if (!nav.moved) return
    const pending = reportRef.current
    reportRef.current = null
    if (pending) {
      pending.reportValidity()
      return
    }
    const form = formRef.current
    if (form && form.getBoundingClientRect().top < 80) form.scrollIntoView({ behavior: 'smooth', block: 'start' })
    stepHeadRef.current?.focus({ preventScroll: true })
  }, [nav])

  // Cloudflare Turnstile is rendered explicitly once the last step is visible.
  const renderTurnstile = () => {
    const el = turnstileRef.current
    if (turnstileSiteKey && el && window.turnstile && !el.childElementCount) window.turnstile.render(el, { sitekey: turnstileSiteKey })
  }
  useEffect(() => {
    if (!js || step === LAST) renderTurnstile()
  })

  const goTo = (target: number, invalid?: FormControl) => {
    const form = formRef.current
    let summary = nav.summary
    if (form && target === LAST) {
      const fd = new FormData(form)
      const val = (k: string) => String(fd.get(k) || '').trim()
      summary = [
        [t.company, [val('company'), val('country')].filter(Boolean).join(', '), 0],
        [t.name, [val('name'), val('email'), val('phone')].filter(Boolean).join(' · '), 0],
        [t.product, [val('category'), val('product')].filter(Boolean).join(' · '), 1],
        [t.quantity, val('quantity'), 1],
      ]
      const file = fd.get('attachment')
      if (file && typeof file === 'object' && file.size > 0) summary.push([t.attachment, file.name, 1])
    }
    reportRef.current = invalid ?? null
    setNav({ sid: state.submissionId, step: target, summary, moved: true })
  }

  /** Validates the fields of the current step, then moves on. */
  const next = () => {
    const fieldset = formRef.current?.querySelector<HTMLFieldSetElement>(`fieldset[data-step="${step}"]`)
    const invalid = fieldset ? controlsIn(fieldset).find((el) => !el.checkValidity()) : undefined
    if (invalid) {
      invalid.reportValidity()
      return
    }
    goTo(Math.min(step + 1, LAST))
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    if (!js) return
    if (step < LAST) {
      // Enter key on an earlier step: behave like "Continue".
      e.preventDefault()
      next()
      return
    }
    const invalid = controlsIn(e.currentTarget).find((el) => !el.checkValidity())
    if (invalid) {
      e.preventDefault()
      const at = Number(invalid.closest('fieldset[data-step]')?.getAttribute('data-step') ?? LAST)
      if (at === step) invalid.reportValidity()
      else goTo(at, invalid)
    }
  }

  const steps = [t.sectionContact, t.sectionRequirement, t.sectionFinish]

  const err = (name: string) => (state.errors?.[name] ? t.errors[state.errors[name]] : undefined)
  const v = (name: string, fallback = '') => state.values?.[name] ?? fallback

  const prefillCategory =
    prefill?.category && categories.find((c) => c.slug === prefill.category || c.title === prefill.category)?.title

  if (state.status === 'success') {
    return (
      <div className="form-result is-success" role="status" tabIndex={-1} ref={statusRef}>
        <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="10" />
          <path d="m7.5 12.3 3 3 6-6.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h3>{t.successTitle}</h3>
        <p>{t.successText.replace('{ref}', state.reference || '')}</p>
        <button type="button" className="btn btn-outline" onClick={() => window.location.reload()}>
          {t.another}
        </button>
      </div>
    )
  }

  const renderField = ({
    name,
    label,
    required,
    type = 'text',
    hint,
    autoComplete,
    fallback,
    wide,
  }: {
    name: string
    label: string
    required?: boolean
    type?: string
    hint?: string
    autoComplete?: string
    fallback?: string
    wide?: boolean
  }) => {
    const e = err(name)
    return (
      <div className={`field${wide ? ' field-wide' : ''}${e ? ' has-error' : ''}`}>
        <label htmlFor={`f-${name}`}>
          {label}
          {required ? <span className="req" aria-hidden="true"> *</span> : <span className="opt"> ({t.optional})</span>}
        </label>
        <input
          id={`f-${name}`}
          name={name}
          type={type}
          required={required}
          autoComplete={autoComplete}
          defaultValue={v(name, fallback)}
          placeholder={hint}
          aria-invalid={e ? true : undefined}
          aria-describedby={e ? `e-${name}` : undefined}
        />
        {e && (
          <p className="field-error" id={`e-${name}`}>
            {e}
          </p>
        )}
      </div>
    )
  }

  const renderArea = ({ name, label, hint, fallback }: { name: string; label: string; hint?: string; fallback?: string }) => {
    const e = err(name)
    return (
      <div className={`field field-wide${e ? ' has-error' : ''}`}>
        <label htmlFor={`f-${name}`}>
          {label} <span className="opt">({t.optional})</span>
        </label>
        <textarea
          id={`f-${name}`}
          name={name}
          rows={3}
          defaultValue={v(name, fallback)}
          placeholder={hint}
          aria-invalid={e ? true : undefined}
          aria-describedby={e ? `e-${name}` : undefined}
        />
        {e && (
          <p className="field-error" id={`e-${name}`}>
            {e}
          </p>
        )}
      </div>
    )
  }

  return (
    <form
      action={action}
      onSubmit={onSubmit}
      ref={formRef}
      className={`enquiry-form${js ? ' is-stepped' : ''}`}
      key={`${state.submissionId ?? 0}-${urlPrefill ? 1 : 0}`}
      noValidate={js}
    >
      {js && (
        <div className="form-steps" ref={stepHeadRef} tabIndex={-1} aria-live="polite">
          <p className="form-steps-count">
            {t.stepOf.replace('{n}', String(step + 1)).replace('{total}', String(steps.length))}
          </p>
          <ol>
            {steps.map((label, i) => (
              <li key={label} className={i < step ? 'is-done' : i === step ? 'is-current' : undefined} aria-current={i === step ? 'step' : undefined}>
                {i < step ? (
                  <button type="button" onClick={() => goTo(i)}>
                    <span className="form-steps-dot" aria-hidden="true">
                      ✓
                    </span>
                    <span className="form-steps-label">{label}</span>
                  </button>
                ) : (
                  <span>
                    <span className="form-steps-dot" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="form-steps-label">{label}</span>
                  </span>
                )}
              </li>
            ))}
          </ol>
          <div className="form-steps-bar" aria-hidden="true">
            <span style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
          </div>
        </div>
      )}

      {state.status === 'error' && (
        <div className="form-result is-error" role="alert" tabIndex={-1} ref={statusRef}>
          <strong>{t.errorTitle}</strong>{' '}
          {state.message === 'fields'
            ? t.errorFields
            : state.message === 'rate'
              ? t.errorRate
              : state.message === 'captcha'
                ? t.errors.captcha
                : t.errorGeneric}
        </div>
      )}

      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="sourcePage" value={pathname || ''} />
      <input type="hidden" name="_t" ref={startedRef} defaultValue="" />
      <input type="hidden" name="model" value={v('model', prefill?.model || '')} />
      <div className="hp" aria-hidden="true">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <fieldset data-step="0" hidden={js && step !== 0}>
        <legend>{t.sectionContact}</legend>
        <div className="field-grid">
          {renderField({ name: "company", label: t.company, required: true, autoComplete: "organization" })}
          {renderField({ name: "country", label: t.country, required: true, autoComplete: "country-name" })}
          {renderField({ name: "name", label: t.name, required: true, autoComplete: "name" })}
          {renderField({ name: "email", label: t.email, required: true, type: "email", autoComplete: "email" })}
          {renderField({ name: "phone", label: t.phone, type: "tel", autoComplete: "tel" })}
        </div>
      </fieldset>

      <fieldset data-step="1" hidden={js && step !== 1}>
        <legend>{t.sectionRequirement}</legend>
        <div className="field-grid">
          <div className={`field${err('category') ? ' has-error' : ''}`}>
            <label htmlFor="f-category">
              {t.category} <span className="opt">({t.optional})</span>
            </label>
            <select id="f-category" name="category" defaultValue={v('category', prefillCategory || '')}>
              <option value="">{t.selectCategory}</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.title}>
                  {c.title}
                </option>
              ))}
              <option value="Other">{t.other}</option>
            </select>
          </div>
          {renderField({
            name: 'product',
            label: t.product,
            hint: t.productHint,
            fallback: [prefill?.product, prefill?.model ? `(${prefill.model})` : ''].filter(Boolean).join(' '),
          })}
          {renderField({ name: "quantity", label: t.quantity, required: true, hint: t.quantityHint, wide: true })}
          {renderArea({ name: "specifications", label: t.specifications, hint: t.specificationsHint })}
          {renderArea({ name: "branding", label: t.branding, hint: t.brandingHint })}
          <div className={`field field-wide${err('attachment') ? ' has-error' : ''}`}>
            <label htmlFor="f-attachment">
              {t.attachment} <span className="opt">({t.optional})</span>
            </label>
            <input
              id="f-attachment"
              name="attachment"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.zip"
              aria-describedby="h-attachment"
            />
            <p className="field-hint" id="h-attachment">
              {t.attachmentHint}
            </p>
            {err('attachment') && <p className="field-error">{err('attachment')}</p>}
          </div>
        </div>
      </fieldset>

      <fieldset data-step="2" hidden={js && step !== 2}>
        <legend>{t.sectionDelivery}</legend>
        <div className="field-grid">
          {renderField({ name: "destination", label: t.destination, hint: t.destinationHint })}
          <div className="field">
            <label htmlFor="f-incoterm">
              {t.incoterm} <span className="opt">({t.optional})</span>
            </label>
            <select id="f-incoterm" name="incoterm" defaultValue={v('incoterm', '')}>
              <option value="">{t.incotermOptions.unsure}</option>
              {(['FOB', 'CIF', 'DDP', 'EXW'] as const).map((o) => (
                <option key={o} value={o}>
                  {t.incotermOptions[o]}
                </option>
              ))}
            </select>
          </div>
          {renderArea({ name: "delivery", label: t.delivery, hint: t.deliveryHint })}
        </div>

        {js && nav.summary.length > 0 && (
          <div className="form-review">
            <h3>{t.review}</h3>
            <dl>
              {nav.summary.map(([label, value, at]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value || <span className="opt">{t.reviewEmpty}</span>}</dd>
                  <dd className="form-review-edit">
                    <button type="button" className="btn-link" onClick={() => goTo(at)}>
                      {t.edit}
                      <span className="sr-only"> {label}</span>
                    </button>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {turnstileSiteKey && (
          <>
            <Script
              src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
              strategy="afterInteractive"
              onReady={renderTurnstile}
            />
            <div className="cf-turnstile" ref={turnstileRef} />
            {err('captcha') && <p className="field-error">{err('captcha')}</p>}
          </>
        )}

        <div className={`consent${err('consent') ? ' has-error' : ''}`}>
          <input id="f-consent" name="consent" type="checkbox" required aria-describedby={err('consent') ? 'e-consent' : undefined} />
          <label htmlFor="f-consent">
            {t.consent}{' '}
            <Link href={`/${locale}/privacy`} target="_blank">
              {t.consentLink}
            </Link>
            .<span className="req" aria-hidden="true"> *</span>
          </label>
          {err('consent') && (
            <p className="field-error" id="e-consent">
              {err('consent')}
            </p>
          )}
        </div>
      </fieldset>

      <div className="form-actions">
        {js && step > 0 && (
          <button type="button" className="btn btn-outline btn-lg" onClick={() => goTo(step - 1)}>
            ← {t.back}
          </button>
        )}
        {js && step < LAST ? (
          // A submit button so Enter in a field also continues; onSubmit turns it into "next step".
          <button type="submit" className="btn btn-primary btn-lg">
            {t.next} →
          </button>
        ) : (
          <button type="submit" className="btn btn-primary btn-lg" disabled={pending}>
            {pending ? t.submitting : t.submit}
          </button>
        )}
        <p className="field-hint">
          <span className="req">*</span> {t.required}
        </p>
      </div>
    </form>
  )
}
