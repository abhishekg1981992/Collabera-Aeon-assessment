import type { HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Faint accent-tinted fill used by dashboard content cards. */
  tinted?: boolean
}

export function Card({ tinted = false, className = '', ...props }: CardProps) {
  return (
    <div
      className={`rounded-2xl border border-line ${tinted ? 'bg-accent-tint' : 'bg-surface'} ${className}`}
      {...props}
    />
  )
}
