import { ShieldIcon } from './icons.tsx'

interface SecureWordBoxProps {
  word: string
  /** Seconds remaining before the word expires. */
  secondsLeft: number
  expired: boolean
}

/**
 * Anti-phishing secure word display (design ref: 02-password.png).
 * The server proves itself to the user before the password is entered.
 */
export function SecureWordBox({ word, secondsLeft, expired }: SecureWordBoxProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
          Your secure word
        </span>
        <span
          aria-live="polite"
          className={`text-xs font-semibold tabular-nums ${
            expired ? 'text-danger' : secondsLeft <= 10 ? 'text-danger' : 'text-ink-soft'
          }`}
        >
          {expired ? 'Expired' : `Expires in ${secondsLeft}s`}
        </span>
      </div>
      <div
        className={`flex h-11 items-center gap-2.5 rounded-xl border border-line px-4 ${
          expired ? 'bg-field opacity-60' : 'bg-field'
        }`}
      >
        <ShieldIcon size={18} className={expired ? 'text-ink-faint' : 'text-accent'} />
        <span
          className={`text-sm font-bold uppercase tracking-[0.18em] ${
            expired ? 'text-ink-faint line-through' : 'text-accent'
          }`}
        >
          {word}
        </span>
      </div>
      <p className="text-xs text-ink-faint">
        If this word looks unfamiliar, do not enter your password.
      </p>
    </div>
  )
}
