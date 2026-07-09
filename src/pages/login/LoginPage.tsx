import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { StepProgress } from '../../components/ui/StepProgress.tsx'
import { ThemeToggle } from '../../components/ui/ThemeToggle.tsx'
import { BankLogoIcon, ChevronLeftIcon } from '../../components/ui/icons.tsx'
import { backToEmail, type LoginStep } from '../../store/authSlice.ts'
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts'
import { BrandPanel } from './BrandPanel.tsx'
import { StepEmail } from './StepEmail.tsx'
import { StepMfa } from './StepMfa.tsx'
import { StepPassword } from './StepPassword.tsx'

const stepIndex: Record<Exclude<LoginStep, 'authenticated'>, number> = {
  email: 0,
  password: 1,
  mfa: 2,
}

export function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { step, signedOutReason } = useAppSelector((s) => s.auth)

  useEffect(() => {
    if (step === 'authenticated') {
      const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'
      navigate(from, { replace: true })
    }
  }, [step, navigate, location.state])

  if (step === 'authenticated') return null

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <BrandPanel />

      <div className="relative flex flex-col bg-canvas">
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-2 lg:invisible">
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-white">
              <BankLogoIcon size={16} />
            </span>
            <span className="font-display text-base font-semibold">Dummy Bank</span>
          </div>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-16">
          <div className="w-full max-w-85 space-y-6">
            {signedOutReason && step === 'email' && (
              <p
                role="status"
                className="rounded-xl border border-line bg-accent-tint px-4 py-3 text-sm text-ink-soft"
              >
                {signedOutReason}
              </p>
            )}

            <div className="flex items-center gap-3">
              {step !== 'email' && (
                <button
                  type="button"
                  onClick={() => dispatch(backToEmail())}
                  aria-label="Back to email"
                  className="text-ink-faint hover:text-ink"
                >
                  <ChevronLeftIcon size={20} />
                </button>
              )}
              <StepProgress active={stepIndex[step]} />
            </div>

            {step === 'email' && <StepEmail />}
            {step === 'password' && <StepPassword />}
            {step === 'mfa' && <StepMfa />}
          </div>
        </div>
      </div>
    </div>
  )
}
