import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'danger-outline' | 'ghost'

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  loading?: boolean
  fullWidth?: boolean
  children: ReactNode
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-accent text-white hover:brightness-110 disabled:bg-btn-disabled disabled:hover:brightness-100',
  'danger-outline':
    'bg-surface text-danger border border-danger-soft/40 hover:bg-danger/5 disabled:opacity-50',
  ghost: 'bg-transparent text-ink-soft hover:bg-field disabled:opacity-50',
}

export function PillButton({
  variant = 'primary',
  loading = false,
  fullWidth = false,
  disabled,
  children,
  className = '',
  ...props
}: PillButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-all disabled:cursor-not-allowed ${variantClasses[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading && (
        <span
          role="status"
          aria-label="Loading"
          className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
        />
      )}
      {children}
    </button>
  )
}
