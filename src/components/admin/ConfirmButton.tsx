'use client'

/** Submit button that asks for confirmation first (used for deletes). */
export function ConfirmButton({
  message,
  children,
  className = 'btn-danger',
  name,
  value,
}: {
  message: string
  children: React.ReactNode
  className?: string
  name?: string
  value?: string
}) {
  return (
    <button
      type="submit"
      className={`abtn ${className}`}
      name={name}
      value={value}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault()
      }}
    >
      {children}
    </button>
  )
}
