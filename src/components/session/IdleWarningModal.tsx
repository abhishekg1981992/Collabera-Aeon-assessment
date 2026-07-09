import { PillButton } from '../ui/PillButton.tsx'
import { ClockIcon } from '../ui/icons.tsx'

interface IdleWarningModalProps {
  secondsLeft: number
  onStay: () => void
  onSignOut: () => void
}

/** No mockup exists for this — composed from the pack's card/button tokens. */
export function IdleWarningModal({ secondsLeft, onStay, onSignOut }: IdleWarningModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-6"
      role="presentation"
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="idle-title"
        aria-describedby="idle-desc"
        className="w-full max-w-sm space-y-5 rounded-2xl border border-line bg-surface p-6 text-center shadow-xl"
      >
        <div className="flex justify-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-accent-tint text-accent">
            <ClockIcon size={24} />
          </span>
        </div>

        <div className="space-y-1.5">
          <h2 id="idle-title" className="font-display text-xl font-semibold">
            Are you still there?
          </h2>
          <p id="idle-desc" className="text-sm text-ink-soft">
            For your security, you will be signed out in{' '}
            <strong aria-live="polite" className="tabular-nums text-danger">
              {secondsLeft}s
            </strong>{' '}
            unless you respond.
          </p>
        </div>

        <div className="space-y-2.5">
          <PillButton fullWidth onClick={onStay} autoFocus>
            Stay signed in
          </PillButton>
          <PillButton fullWidth variant="danger-outline" onClick={onSignOut}>
            Sign out
          </PillButton>
        </div>
      </div>
    </div>
  )
}
