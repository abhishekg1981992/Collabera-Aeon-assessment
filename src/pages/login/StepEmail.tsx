import { useState, type FormEvent } from 'react'
import { PillButton } from '../../components/ui/PillButton.tsx'
import { TextField } from '../../components/ui/TextField.tsx'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import { continueToPassword, requestSecureWord } from '../../store/authSlice.ts'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function StepEmail() {
  const dispatch = useAppDispatch()
  const { status, error, email: knownEmail, secureWord } = useAppSelector((s) => s.auth)
  const [email, setEmail] = useState(knownEmail ?? '')

  const valid = EMAIL_PATTERN.test(email.trim())

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!valid || status === 'loading') return
    const normalized = email.trim().toLowerCase()

    // Coming back from step 2 with a still-valid word: no need to re-issue
    // (also avoids tripping the 10s rate limit).
    const wordStillValid =
      secureWord &&
      knownEmail === normalized &&
      Date.now() < secureWord.issuedAt + secureWord.expiresIn * 1000
    if (wordStillValid) {
      dispatch(continueToPassword())
      return
    }
    void dispatch(requestSecureWord({ email: normalized }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold">Welcome back</h1>
        <p className="text-sm text-ink-soft">Enter your email to continue securely.</p>
      </div>

      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@dummybank.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoFocus
      />

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error.message}
        </p>
      )}

      <PillButton type="submit" fullWidth disabled={!valid} loading={status === 'loading'}>
        Continue
      </PillButton>

      <p className="text-center text-xs text-ink-faint">
        Demo: maker@dummybank.com or viewer@dummybank.com
      </p>
    </form>
  )
}
