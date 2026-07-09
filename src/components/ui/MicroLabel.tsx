import type { LabelHTMLAttributes } from 'react'

/** Uppercase letter-spaced micro-label used above inputs and on cards. */
export function MicroLabel({ className = '', ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={`block text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-faint ${className}`}
      {...props}
    />
  )
}
