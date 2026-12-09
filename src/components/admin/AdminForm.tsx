'use client'

import { startTransition, useActionState } from 'react'

import type { FormState } from '@/lib/admin/form'

/**
 * Form that posts to a server action and shows its error/success message.
 * Submits manually so the browser keeps what was typed when the server reports an error.
 */
export function AdminForm({
  action,
  children,
  className,
}: {
  action: (prev: FormState, fd: FormData) => Promise<FormState>
  children: React.ReactNode
  className?: string
}) {
  const [state, formAction, pending] = useActionState(action, {})
  return (
    <form
      className={className ? `admin-form ${className}` : 'admin-form'}
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault()
        const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null
        const fd = new FormData(e.currentTarget, submitter)
        startTransition(() => formAction(fd))
      }}
    >
      {state.error && (
        <p className="alert alert-error" role="alert">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="alert alert-ok" role="status">
          {state.ok}
        </p>
      )}
      <fieldset disabled={pending} className="admin-fieldset">
        {children}
      </fieldset>
      {pending && <p className="saving">Saving…</p>}
    </form>
  )
}
