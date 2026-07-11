import { useEffect, useState, type FormEvent } from 'react'
import { PillButton } from '../../components/ui/PillButton.tsx'
import { SecureWordBox } from '../../components/ui/SecureWordBox.tsx'
import { TextField } from '../../components/ui/TextField.tsx'
import { EyeIcon, EyeOffIcon } from '../../components/ui/icons.tsx'
import { useCountdown } from '../../hooks/useCountdown.ts'
import { requestSecureWord, secureWordExpired, submitLogin } from '../../store/authSlice.ts'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'

export function StepPassword() {
  const dispatch = useAppDispatch()
  const { email, secureWord, status, error } = useAppSelector((s) => s.auth)
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)

  // The slice clears the word before this component unmounts on success, so
  // guard rather than assume; the parent only renders this step when present.
  const issuedAt = secureWord?.issuedAt ?? 0
  const ttl = secureWord?.expiresIn ?? 0
  const { secondsLeft, expired } = useCountdown(issuedAt, ttl)

  useEffect(() => {
    if (expired && secureWord) dispatch(secureWordExpired())
  }, [expired, secureWord, dispatch])

  if (!secureWord) return null

  const canSubmit = password.length > 0 && !expired && status !== 'loading'

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    void dispatch(submitLogin({ password }))
  }

  // Expiry recovery: fetch a fresh word in place and reset the password field.
  function handleRefresh() {
    if (!email) return
    setPassword('')
    void dispatch(requestSecureWord({ email }))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="space-y-1">
        <h1 className="font-display text-2xl font-semibold">Verify identity</h1>
        <p className="text-sm text-ink-soft">
          Signing in as <strong className="text-ink">{email}</strong>
        </p>
      </div>

      <SecureWordBox word={secureWord.word} secondsLeft={secondsLeft} expired={expired} />

      <TextField
        label="Password"
        type={visible ? 'text' : 'password'}
        autoComplete="current-password"
        placeholder="Enter your password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={expired}
        autoFocus
        trailing={
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="text-ink-faint hover:text-ink-soft"
          >
            {visible ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
          </button>
        }
      />

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error.message}
        </p>
      )}

      {expired ? (
        <PillButton
          type="button"
          fullWidth
          onClick={handleRefresh}
          loading={status === 'loading'}
        >
          Request a new secure word
        </PillButton>
      ) : (
        <PillButton type="submit" fullWidth disabled={!canSubmit} loading={status === 'loading'}>
          Sign In
        </PillButton>
      )}

      <p className="text-center text-xs text-ink-faint">
        Demo: use <code className="font-mono">"password123"</code>
      </p>
    </form>
  )
}
