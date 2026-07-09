import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

interface MfaDigitInputProps {
  /** Current code, up to `length` digits. */
  value: string
  onChange: (next: string) => void
  length?: number
  disabled?: boolean
}

/**
 * Row of individual digit boxes (design ref: 03-mfa.png).
 * Auto-advances on entry, backspace moves back, full-code paste supported.
 */
export function MfaDigitInput({ value, onChange, length = 6, disabled = false }: MfaDigitInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([])

  function focusBox(index: number) {
    refs.current[index]?.focus()
  }

  function handleChange(index: number, raw: string) {
    const digit = raw.replace(/\D/g, '').slice(-1)
    if (!digit) return
    const next = (value.slice(0, index) + digit + value.slice(index + 1)).slice(0, length)
    onChange(next)
    if (index < length - 1) focusBox(index + 1)
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace') {
      e.preventDefault()
      if (value[index]) {
        onChange(value.slice(0, index) + value.slice(index + 1))
      } else if (index > 0) {
        onChange(value.slice(0, index - 1) + value.slice(index))
        focusBox(index - 1)
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      focusBox(index - 1)
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      focusBox(index + 1)
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault()
    const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!digits) return
    onChange(digits)
    focusBox(Math.min(digits.length, length - 1))
  }

  return (
    <div className="flex justify-center gap-2.5">
      {Array.from({ length }, (_, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          disabled={disabled}
          value={value[i] ?? ''}
          aria-label={`Digit ${i + 1} of ${length}`}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className="size-11 rounded-xl border border-line bg-surface text-center text-lg font-semibold text-ink outline-none transition-colors focus:border-accent disabled:bg-field disabled:text-ink-faint sm:size-12"
        />
      ))}
    </div>
  )
}
