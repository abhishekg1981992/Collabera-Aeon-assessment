import { useState, type FormEvent } from 'react'
import { MfaDigitInput } from '../../components/ui/MfaDigitInput.tsx'
import { PillButton } from '../../components/ui/PillButton.tsx'
import { DeviceIcon } from '../../components/ui/icons.tsx'
import { submitMfa } from '../../store/authSlice.ts'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'

function maskEmail(email: string | null): string {
  if (!email) return ''
  const [local = '', domain = ''] = email.split('@')
  return `${local[0]}•••${local.at(-1)}@${domain}`
}

export function StepMfa() {
  const dispatch = useAppDispatch()
  const { email, status, error } = useAppSelector((s) => s.auth)
  const [code, setCode] = useState('')
  const [resent, setResent] = useState(false)

  const locked = error?.code === 'ACCOUNT_LOCKED'
  const canSubmit = code.length === 6 && status !== 'loading' && !locked

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    void dispatch(submitMfa({ code }))
    setCode('')
  }

  function handleResend() {
    // The mock API uses a fixed demo code, so "resend" is a UX affordance only.
    setCode('')
    setResent(true)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold">One more step</h1>
        <p className="text-sm text-ink-soft">
          We sent a 6-digit code to <strong className="text-ink">{maskEmail(email)}</strong>
        </p>
      </div>

      <div className="flex justify-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-mint text-accent">
          <DeviceIcon size={22} />
        </span>
      </div>

      <MfaDigitInput value={code} onChange={setCode} disabled={locked} />

      {error && (
        <p role="alert" className="text-center text-sm text-danger">
          {error.message}
        </p>
      )}
      {resent && !error && (
        <p role="status" className="text-center text-sm text-success">
          A new code has been sent.
        </p>
      )}

      <PillButton type="submit" fullWidth disabled={!canSubmit} loading={status === 'loading'}>
        Verify &amp; Sign In
      </PillButton>

      <p className="text-center text-xs text-ink-faint">
        Demo code: <span className="font-mono tracking-[0.3em]">473829</span>
      </p>
      <p className="text-center">
        <button
          type="button"
          onClick={handleResend}
          disabled={locked}
          className="text-xs font-medium text-ink-soft underline hover:text-ink disabled:opacity-50"
        >
          Resend code
        </button>
      </p>
    </form>
  )
}
