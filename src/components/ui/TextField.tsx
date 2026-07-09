import { useId, type InputHTMLAttributes, type ReactNode } from 'react'
import { MicroLabel } from './MicroLabel.tsx'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string | null
  trailing?: ReactNode
}

export function TextField({ label, error, trailing, className = '', ...props }: TextFieldProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="space-y-1.5">
      <MicroLabel htmlFor={id}>{label}</MicroLabel>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`h-11 w-full rounded-xl border bg-surface px-4 text-sm text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-accent disabled:bg-field disabled:text-ink-faint ${
            error ? 'border-danger' : 'border-line'
          } ${trailing ? 'pr-11' : ''} ${className}`}
          {...props}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-3 flex items-center">{trailing}</div>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
